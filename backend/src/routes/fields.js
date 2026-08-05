const express = require('express');
const auth = require('../middleware/auth');
const Field = require('../models/field');
const Application = require('../models/application');
const { createNotification } = require('../utils/notify');

const router = express.Router();

// Public list for students (only active fields)
router.get('/', auth, async (req, res) => {
  try {
    const list = await Field.find({ active: true }).sort({ name: 1 }).lean();
    res.json({ ok: true, fields: list });
  } catch (e) {
    res.status(500).json({ error: 'failed_to_list_fields' });
  }
});

// Admin list (all fields)
router.get('/admin', auth, async (req, res) => {
  if (!['admin','osta'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  try {
    const list = await Field.find({}).sort({ name: 1 }).lean();
    res.json({ ok: true, fields: list });
  } catch (e) {
    res.status(500).json({ error: 'failed_to_list_all_fields' });
  }
});

// Admin CRUD
router.post('/', auth, async (req, res) => {
  if (!['admin','osta'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  try {
    const { name, description, quota, active, startDate } = req.body;
    const f = new Field({ name, description, quota: quota||0, active: active!==false, startDate });
    await f.save();
    res.json({ ok: true, field: f });
  } catch (e) { res.status(400).json({ error: 'failed_to_create_field' }); }
});

router.put('/:id', auth, async (req, res) => {
  if (!['admin','osta'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  try {
    const { name, description, quota, active, startDate } = req.body;
    const f = await Field.findByIdAndUpdate(req.params.id, { $set: { name, description, quota, active, startDate } }, { new: true });
    if (!f) return res.status(404).json({ error: 'not_found' });
    res.json({ ok: true, field: f });
  } catch (e) { res.status(400).json({ error: 'failed_to_update_field' }); }
});

router.delete('/:id', auth, async (req, res) => {
  if (!['admin','osta'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  try {
    await Field.findByIdAndDelete(req.params.id);
    res.json({ ok: true });
  } catch (e) { res.status(400).json({ error: 'failed_to_delete_field' }); }
});

// Get students who selected a specific field (admin only)
router.get('/:fieldId/students', auth, async (req, res) => {
  if (!['admin','osta'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  try {
    const { fieldId } = req.params;
    const applications = await Application.find({ 
      selectedField: fieldId,
      status: { $in: ['approved', 'in_progress', 'completed'] }
    })
    .populate('studentId', 'name email studentId universityCode')
    .populate('universityId', 'name code')
    .populate('selectedField', 'name')
    .sort({ selectedAt: -1 })
    .lean();

    const students = applications.map(app => ({
      applicationId: app._id,
      studentName: app.studentId?.name || 'Unknown',
      studentEmail: app.studentId?.email || 'Unknown',
      studentId: app.studentId?.studentId || 'Unknown',
      universityName: app.universityId?.name || 'Unknown',
      universityCode: app.universityId?.code || 'Unknown',
      department: app.department || 'Unknown',
      selectedAt: app.selectedAt,
      status: app.status
    }));

    res.json({ ok: true, students, fieldName: applications[0]?.selectedField?.name || 'Unknown Field' });
  } catch (e) {
    res.status(500).json({ error: 'failed_to_get_field_students' });
  }
});

// Download students CSV for a specific field (admin only)
router.get('/:fieldId/students/download', auth, async (req, res) => {
  if (!['admin','osta'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  try {
    const { fieldId } = req.params;
    const field = await require('../models/field').findById(fieldId);
    if (!field) return res.status(404).json({ error: 'field_not_found' });

    const applications = await Application.find({ 
      selectedField: fieldId,
      status: { $in: ['approved', 'in_progress', 'completed'] }
    })
    .populate('studentId', 'name email studentId universityCode')
    .populate('universityId', 'name code')
    .sort({ selectedAt: -1 })
    .lean();

    // Generate CSV content
    const csvHeaders = 'Student Name,Student ID,Email,University,Department,Selected Date,Status\n';
    const csvRows = applications.map(app => {
      const studentName = (app.studentId?.name || 'Unknown').replace(/"/g, '""');
      const studentId = app.studentId?.studentId || 'Unknown';
      const email = app.studentId?.email || 'Unknown';
      const university = (app.universityId?.name || 'Unknown').replace(/"/g, '""');
      const department = (app.department || 'Unknown').replace(/"/g, '""');
      const selectedDate = app.selectedAt ? new Date(app.selectedAt).toLocaleDateString() : 'Unknown';
      const status = app.status || 'Unknown';
      
      return `"${studentName}","${studentId}","${email}","${university}","${department}","${selectedDate}","${status}"`;
    }).join('\n');

    const csvContent = csvHeaders + csvRows;
    const filename = `${field.name.replace(/[^a-zA-Z0-9]/g, '_')}_students_${new Date().toISOString().split('T')[0]}.csv`;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csvContent);
  } catch (e) {
    res.status(500).json({ error: 'failed_to_download_students' });
  }
});

// Student selects a field
router.post('/choose', auth, async (req, res) => {
  try {
    if (req.user.role !== 'student') return res.status(403).json({ error: 'Forbidden' });
    const { applicationId, fieldId } = req.body;
    const app = await Application.findById(applicationId);
    if (!app) return res.status(404).json({ error: 'application_not_found' });
    if (!app.studentId.equals(req.user._id)) return res.status(403).json({ error: 'Forbidden' });
    if (app.status !== 'approved') return res.status(400).json({ error: 'application_not_approved' });

    const field = await Field.findById(fieldId);
    if (!field || !field.active) return res.status(400).json({ error: 'invalid_field' });
    if (field.quota && field.assignedCount >= field.quota) return res.status(400).json({ error: 'field_full' });

    // Assign
    app.selectedField = field._id;
    app.selectedAt = new Date();
    await app.save();

    field.assignedCount = (field.assignedCount || 0) + 1;
    await field.save();

    // Notify admins: student accepted placement (selection)
    try {
      const User = require('../models/user');
      const admins = await User.find({ role: { $in: ['admin','osto'] } }).select('_id');
      for (const a of admins) {
        await createNotification(a._id, {
          type: 'admin_student_accepted_placement',
          title: 'Field selection submitted',
          message: `${req.user.name || req.user.email} selected ${field.name}`,
          related: { applicationId: app._id }
        });
      }
    } catch {}

    res.json({ ok: true, applicationId: app._id, field: { id: field._id, name: field.name } });
  } catch (e) {
    res.status(500).json({ error: 'failed_to_choose_field' });
  }
});

module.exports = router;
