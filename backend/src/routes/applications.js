const express = require('express');
const mongoose = require('mongoose');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const Application = require('../models/application');
const Document = require('../models/document');
const auth = require('../middleware/auth');
const { uploadFile, downloadFile } = require('../utils/storage');

const router = express.Router();

const ALLOWED_MIME_TYPES = new Set([
  'application/pdf',
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 10 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    if (!ALLOWED_MIME_TYPES.has(file.mimetype)) {
      return cb(new Error('Only PDF, JPG, PNG, and WebP files are allowed.'));
    }
    cb(null, true);
  },
});

// Get application statistics (public endpoint) - MUST be before any routes with /:id
router.get('/stats', async (req, res) => {
  try {
    const totalApplications = await Application.countDocuments();
    const pendingApplications = await Application.countDocuments({ status: 'submitted' });
    const approvedApplications = await Application.countDocuments({ status: 'approved' });
    const rejectedApplications = await Application.countDocuments({ status: 'rejected' });

    res.json({
      total: totalApplications,
      pending: pendingApplications,
      approved: approvedApplications,
      rejected: rejectedApplications
    });
  } catch (e) {
    res.status(500).json({ error: 'failed_to_get_stats' });
  }
});

// Create application (draft)
router.post('/', auth, async (req, res) => {
  try {
    const { universityId, department, title, startDateRequested, endDateRequested, selectedField } = req.body;
    const resolvedUniversityId = universityId || req.user.universityId;
    if (!resolvedUniversityId) return res.status(400).json({ error: 'universityId required' });

    let validFieldId;
    if (selectedField) {
      const Field = require('../models/field');
      const fieldDoc = await Field.findOne({ _id: selectedField, active: true }).select('_id');
      if (!fieldDoc) return res.status(400).json({ error: 'Selected internship field is invalid or inactive' });
      validFieldId = fieldDoc._id;
    }

    const app = new Application({
      studentId: req.user._id,
      universityId: resolvedUniversityId,
      selectedField: validFieldId,
      department: department || req.user.department || undefined,
      title: title || 'Internship Application',
      startDateRequested,
      endDateRequested
    });
    await app.save();
    // No notifications for draft creation - only notify when actually submitted
    res.json({ ok: true, application: app });
  } catch (e) {
    console.error('Create application error:', e);
    res.status(500).json({ error: 'failed_to_create_application' });
  }
});

// Submit application
router.post('/:id/submit', auth, async (req, res) => {
  const app = await Application.findById(req.params.id);
  if (!app) return res.status(404).json({ error: 'Not found' });
  if (!app.studentId.equals(req.user._id)) return res.status(403).json({ error: 'Forbidden' });
  app.status = 'submitted';
  app.submittedAt = new Date();
  await app.save();
  
  try {
    const { createNotification } = require('../utils/notify');
    // student confirmation
    await createNotification(req.user._id, {
      type: 'application_submitted',
      title: 'Application submitted',
      message: 'Your application has been submitted successfully.',
      related: { applicationId: app._id }
    });
    // notify admins
    const User = require('../models/user');
    const admins = await User.find({ role: { $in: ['admin','osta'] } }).select('_id');
    for (const a of admins) {
      await createNotification(a._id, {
        type: 'admin_new_application',
        title: 'New application submitted',
        message: `Application submitted by ${req.user.name || req.user.email}`,
        related: { applicationId: app._id },
        action: { label: 'Review', url: `/admin/applications/${app._id}` },
        priority: 'normal'
      });
    }
  } catch (e) { console.error('Notify error', e); }
  
  res.json({ ok: true, application: app });
});

// Upload document for application
router.post('/:id/documents', auth, upload.single('file'), async (req, res) => {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ error: 'Application not found' });
    if (!app.studentId.equals(req.user._id)) return res.status(403).json({ error: 'Forbidden' });
    const file = req.file;
    if (!file) return res.status(400).json({ error: 'No file uploaded' });

    const stored = await uploadFile({
      buffer: file.buffer,
      originalname: file.originalname,
      mimeType: file.mimetype,
      folder: `applications/${app._id}`,
    });

    const doc = new Document({
      applicationId: app._id,
      uploaderId: req.user._id,
      filename: file.originalname,
      mimeType: file.mimetype,
      size: file.size,
      storagePath: stored.storagePath,
      storageProvider: stored.storageProvider,
    });
    await doc.save();

    // notify admin if missing docs uploaded (basic heuristic: always notify for now)
    try {
      const { createNotification } = require('../utils/notify');
      const User = require('../models/user');
      const admins = await User.find({ role: { $in: ['admin','osta'] } }).select('_id');
      for (const a of admins) {
        await createNotification(a._id, {
          type: 'admin_document_uploaded',
          title: 'Document uploaded',
          message: `${req.user.name || req.user.email} uploaded ${file.originalname}`,
          related: { applicationId: app._id },
          action: { label: 'View', url: `/admin/applications/${app._id}` }
        });
      }
    } catch (e) { console.error('Notify error', e); }

    res.json({ ok: true, document: doc });
  } catch (err) {
    console.error('Upload document error:', err);
    res.status(500).json({ error: err.message || 'Failed to upload document' });
  }
});

// Upload additional documents for applications requesting more docs
router.post('/:id/upload-additional', auth, upload.fields([
  { name: 'cv', maxCount: 1 },
  { name: 'additional1', maxCount: 1 },
  { name: 'additional2', maxCount: 1 },
  { name: 'additional3', maxCount: 1 }
]), async (req, res) => {
  try {
    const app = await Application.findById(req.params.id);
    if (!app) return res.status(404).json({ error: 'Application not found' });
    if (!app.studentId.equals(req.user._id)) return res.status(403).json({ error: 'Forbidden' });
    
    if (app.status !== 'requested_more_docs') {
      return res.status(400).json({ error: 'Application is not requesting additional documents' });
    }

    const files = req.files;
    if (!files || Object.keys(files).length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    // Save each uploaded file as a document
    const savedDocs = [];
    for (const [fieldName, fileArray] of Object.entries(files)) {
      if (fileArray && fileArray.length > 0) {
        const file = fileArray[0];
        const stored = await uploadFile({
          buffer: file.buffer,
          originalname: file.originalname,
          mimeType: file.mimetype,
          folder: `applications/${app._id}`,
        });
        const doc = new Document({
          applicationId: app._id,
          uploaderId: req.user._id,
          filename: file.originalname,
          mimeType: file.mimetype,
          size: file.size,
          storagePath: stored.storagePath,
          storageProvider: stored.storageProvider,
        });
        await doc.save();
        savedDocs.push(doc);
      }
    }

    // Update application status back to submitted for admin review
    app.status = 'submitted';
    app.comments.push({
      by: req.user._id,
      text: `Student uploaded ${savedDocs.length} additional document(s): ${savedDocs.map(d => d.filename).join(', ')}`,
      at: new Date()
    });
    await app.save();

    // Notify admins about the additional documents
    try {
      const { createNotification } = require('../utils/notify');
      const User = require('../models/user');
      const admins = await User.find({ role: { $in: ['admin','osta'] } }).select('_id');
      
      for (const admin of admins) {
        await createNotification(admin._id, {
          type: 'admin_additional_docs_uploaded',
          title: 'Additional documents uploaded',
          message: `${req.user.name || req.user.email} uploaded ${savedDocs.length} additional document(s)`,
          related: { applicationId: app._id },
          action: { label: 'Review Application', url: `/admin/applications/${app._id}` }
        });
      }
    } catch (e) { 
      console.error('Notification error:', e); 
    }

    res.json({ 
      ok: true, 
      message: 'Additional documents uploaded successfully',
      documents: savedDocs,
      application: app
    });
  } catch (error) {
    console.error('Upload additional docs error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// List documents for an application
router.get('/:id/documents', auth, async (req, res) => {
  const app = await Application.findById(req.params.id);
  if (!app) return res.status(404).json({ error: 'Application not found' });
  // students can see their own, university/osto/admin can see all
  if (req.user.role === 'student' && !app.studentId.equals(req.user._id)) return res.status(403).json({ error: 'Forbidden' });
  if (req.user.role === 'university' && req.user.universityId && !app.universityId.equals(req.user.universityId)) return res.status(403).json({ error: 'Forbidden' });
  // admin and osta can access all applications
  if (!['admin', 'osta', 'student', 'university'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  const docs = await Document.find({ applicationId: app._id }).select('-__v');
  res.json({ ok: true, documents: docs });
});

// Download a document by id
router.get('/documents/:docId/download', auth, async (req, res) => {
  try {
    const doc = await Document.findById(req.params.docId).populate('applicationId');
    if (!doc) return res.status(404).json({ error: 'Document not found' });
    const app = doc.applicationId;
    // permission checks - admin and osta can access all
    if (req.user.role === 'student' && !app.studentId.equals(req.user._id)) return res.status(403).json({ error: 'Forbidden' });
    if (req.user.role === 'university' && req.user.universityId && !app.universityId.equals(req.user.universityId)) return res.status(403).json({ error: 'Forbidden' });
    if (!['admin', 'osta', 'student', 'university'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });

    const buffer = await downloadFile({
      storagePath: doc.storagePath,
      storageProvider: doc.storageProvider,
    });
    if (!buffer) return res.status(404).json({ error: 'File not found in storage' });

    const safeDownloadName = String(doc.filename || 'document').replace(/["\r\n]/g, '');
    res.setHeader('Content-Type', doc.mimeType || 'application/octet-stream');
    res.setHeader('Content-Disposition', `attachment; filename="${safeDownloadName}"`);
    res.send(buffer);
  } catch (err) {
    console.error('Download document error:', err);
    res.status(500).json({ error: 'Failed to download document' });
  }
});

// Get application (role-based)
router.get('/:id', auth, async (req, res) => {
  const app = await Application.findById(req.params.id).populate('studentId', 'name email').populate('universityId', 'name');
  if (!app) return res.status(404).json({ error: 'Not found' });
  // students can see their own, admin/osta can see all
  if (req.user.role === 'student' && !app.studentId._id.equals(req.user._id)) return res.status(403).json({ error: 'Forbidden' });
  if (req.user.role === 'university' && req.user.universityId && !app.universityId._id.equals(req.user.universityId)) return res.status(403).json({ error: 'Forbidden' });
  if (!['admin', 'osta', 'student', 'university'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  res.json({ ok: true, application: app });
});

// Get verification history for an application
router.get('/:id/verifications', auth, async (req, res) => {
  const app = await Application.findById(req.params.id).populate('studentId', 'name email').populate('universityId', 'name');
  if (!app) return res.status(404).json({ error: 'Not found' });

  // permission: student owner, university staff for same university, osta/admin
  if (req.user.role === 'student' && !app.studentId._id.equals(req.user._id)) return res.status(403).json({ error: 'Forbidden' });
  if (req.user.role === 'university' && req.user.universityId && !app.universityId._id.equals(req.user.universityId)) return res.status(403).json({ error: 'Forbidden' });
  if (!['student','university','osta','admin'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });

  // optional pagination
  const limit = Math.min(100, parseInt(req.query.limit || '50', 10) || 50);
  const verifications = (app.pdfVerifications || []).slice(-limit).reverse();
  res.json({ ok: true, verifications, count: verifications.length });
});


// List applications with search and filter
router.get('/', auth, async (req, res) => {
  const { status, search } = req.query;
  const q = {};

  if (status) {
    q.status = status;
  }

  if (req.user.role === 'student') {
    q.studentId = req.user._id;
  }
  
  console.log(`[LIST] Query params - status: ${status}, search: ${search}`);
  console.log(`[LIST] MongoDB query:`, q);
  
  if (search && ['admin', 'osto'].includes(req.user.role)) {
    const searchRegex = new RegExp(search, 'i');
    const User = require('../models/user');
    const University = require('../models/university');

    const matchingStudents = await User.find({ name: searchRegex, role: 'student' }).select('_id');
    const studentIds = matchingStudents.map(s => s._id);

    const matchingUniversities = await University.find({ name: searchRegex }).select('_id');
    const universityIds = matchingUniversities.map(u => u._id);

    const orConditions = [
      { studentId: { $in: studentIds } },
      { universityId: { $in: universityIds } },
    ];

    if (mongoose.Types.ObjectId.isValid(search)) {
      orConditions.push({ _id: search });
    }

    q.$or = orConditions;
  }
  try {
    const applications = await Application.find(q)
      .populate({
        path: 'studentId',
        select: 'name email universityCode studentId',
      })
      .populate('universityId', 'name code')
      .sort({ createdAt: -1 })
      .limit(200);
    
    console.log(`[LIST] Found ${applications.length} applications`);
    if (status === 'pending_letter_upload') {
      console.log(`[LIST] Pending letter apps:`, applications.map(a => `${a.studentId?.name}: ${a.status}`));
    }
    
    res.json({ ok: true, applications });
  } catch (error) {
    console.error('Failed to fetch applications:', error);
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
});

// Decision (approve/reject/request_more_docs)
router.post('/:id/decision', auth, async (req, res) => {
  console.log('Decision request - User role:', req.user.role, 'User ID:', req.user._id, 'Role comparison:', req.user.role === 'admin', req.user.role === 'osta');
  if (req.user.role !== 'osta' && req.user.role !== 'admin') {
    console.log('Access denied for role:', req.user.role, 'Expected: admin or osta');
    return res.status(403).json({ error: `Forbidden - Role '${req.user.role}' not authorized` });
  }
  const { action, comment } = req.body;
  const app = await Application.findById(req.params.id);
  if (!app) return res.status(404).json({ error: 'Not found' });
  if (!['approve','reject','request_more_docs'].includes(action)) return res.status(400).json({ error: 'Invalid action' });
  if (comment) app.comments.push({ by: req.user._id, text: comment, at: new Date() });
  if (action === 'approve') {
    app.status = 'approved';
    app.approvedAt = new Date();
    app.approvedBy = req.user._id;
    // Store custom letter details if provided
    if (req.body.letterDetails) {
      app.letterDetails = req.body.letterDetails;
    }
  } else if (action === 'reject') app.status = 'rejected';
  if (action === 'request_more_docs') app.status = 'requested_more_docs';
  app.reviewedAt = new Date();
  app.decisionBy = req.user._id;
  await app.save();

  try {
    const { createNotification } = require('../utils/notify');
    if (app.status === 'approved') {
      const approvalMessage = comment 
        ? `Your application is approved. Admin message: "${comment}". Download your approval letter now.`
        : 'Your application is approved. Download your approval letter now.';
      await createNotification(app.studentId, {
        type: 'application_approved',
        title: 'Application approved',
        message: approvalMessage,
        related: { applicationId: app._id },
        action: { label: 'Download Letter', url: `/applications/${app._id}/letter` }
      });
    } else if (app.status === 'rejected') {
      const rejectionMessage = comment 
        ? `Sorry, your application did not meet requirements. Admin message: "${comment}".`
        : 'Sorry, your application did not meet requirements.';
      await createNotification(app.studentId, {
        type: 'application_rejected',
        title: 'Application rejected',
        message: rejectionMessage,
        related: { applicationId: app._id }
      });
    } else if (app.status === 'requested_more_docs') {
      const docsMessage = comment 
        ? `Please upload additional documents for your application. Admin message: "${comment}".`
        : 'Please upload additional documents for your application.';
      await createNotification(app.studentId, {
        type: 'application_more_docs_requested',
        title: 'More documents requested',
        message: docsMessage,
        related: { applicationId: app._id },
        action: { label: 'Upload Documents', url: `/applications/${app._id}/upload-docs` }
      });
    }
  } catch (e) { console.error('Notify error', e); }

  res.json({ ok: true, application: app });
});

// Step 1: Initial approval - sends email template to admin
router.post('/:id/approve', auth, async (req, res) => {
  if (req.user.role !== 'osta' && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  
  const { comment } = req.body;
  const app = await Application.findById(req.params.id);
  if (!app) return res.status(404).json({ error: 'Not found' });

  console.log(`[APPROVE] Before update - App ${app._id} status: ${app.status}`);
  
  // Update application status to pending_letter_upload
  app.status = 'pending_letter_upload';
  app.reviewedAt = new Date();
  app.decisionBy = req.user._id;
  
  if (comment) app.comments.push({ by: req.user._id, text: comment, at: new Date() });
  await app.save();
  
  console.log(`[APPROVE] After update - App ${app._id} status: ${app.status}`);

  try {
    const { sendApprovalTemplateEmail } = require('../utils/email');
    // Send email to admin with student info template
    await sendApprovalTemplateEmail(app, req.user, comment);
  } catch (e) { console.error('Email error', e); }

  res.json({ ok: true, application: app, message: 'Approval email sent. Please upload the letter next.' });
});

// Step 2: Upload approval letter - notifies student
router.post('/:id/upload-letter', auth, upload.single('approvalLetter'), async (req, res) => {
  if (req.user.role !== 'osta' && req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Forbidden' });
  }
  
  const app = await Application.findById(req.params.id);
  if (!app) return res.status(404).json({ error: 'Not found' });
  
  if (app.status !== 'pending_letter_upload') {
    return res.status(400).json({ error: 'Application must be approved first' });
  }
  
  if (!req.file) {
    return res.status(400).json({ error: 'Approval letter file is required' });
  }

  // Complete the approval process
  app.status = 'approved';
  app.approvedAt = new Date();
  app.approvedBy = req.user._id;
  app.approvalLetterPath = req.file.path;
  await app.save();

  try {
    const { createNotification } = require('../utils/notify');
    
    const approvalMessage = 'Your application is approved! Download your approval letter now.';
    await createNotification(app.studentId, {
      type: 'application_approved',
      title: 'Application approved - Letter ready',
      message: approvalMessage,
      related: { applicationId: app._id },
      action: { label: 'Download Letter', url: `/applications/${app._id}/letter` }
    });
  } catch (e) { console.error('Notify error', e); }

  res.json({ ok: true, application: app, message: 'Letter uploaded successfully. Student has been notified.' });
});

// Generate / download approval letter (only for approved apps)
router.get('/:id/letter', auth, async (req, res) => {
  const appRec = await Application.findById(req.params.id).populate('studentId').populate('universityId');
  if (!appRec) return res.status(404).json({ error: 'Not found' });
  // Only allow student, university staff (same university), osto, admin
  if (req.user.role === 'student' && !appRec.studentId._id.equals(req.user._id)) return res.status(403).json({ error: 'Forbidden' });
  if (req.user.role === 'university' && (!req.user.universityId || !appRec.universityId._id.equals(req.user.universityId))) return res.status(403).json({ error: 'Forbidden' });
  if (!['student','university','osta','admin'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  if (appRec.status !== 'approved') return res.status(400).json({ error: 'Application not approved' });

  // If admin uploaded a custom letter, serve that instead of generating one
  if (appRec.approvalLetterPath && fs.existsSync(appRec.approvalLetterPath)) {
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="approval-letter-${appRec._id}.pdf"`);
    return res.sendFile(path.resolve(appRec.approvalLetterPath));
  }

  // generate PDF
  try {
    const { generateApprovalLetter } = require('../utils/pdf');
    // Use stored letter details if available, otherwise use defaults
    const letterDetails = appRec.letterDetails || {};
    const { buffer, hash, signature, issuedAt } = await generateApprovalLetter(letterDetails, appRec.studentId, appRec.universityId);
  // persist pdf record on the application
  appRec.pdfRecords = appRec.pdfRecords || [];
  appRec.pdfRecords.push({ hash, signature, issuedAt, generatedBy: req.user._id });
  await appRec.save();

  // notify: letter ready
  try {
    const { createNotification } = require('../utils/notify');
    await createNotification(appRec.studentId._id || appRec.studentId, {
      type: 'letter_ready',
      title: 'Approval letter ready',
      message: 'Your approval letter is ready for download.',
      related: { applicationId: appRec._id },
      action: { label: 'Download Letter', url: `/applications/${appRec._id}/letter` }
    });
  } catch (e) { console.error('Notify error', e); }

  res.setHeader('Content-Type', 'application/pdf');
  res.setHeader('Content-Disposition', `attachment; filename=approval-${appRec._id}.pdf`);
  res.setHeader('X-PDF-Hash', hash);
  res.setHeader('X-PDF-Signature', signature);
  res.setHeader('X-PDF-IssuedAt', issuedAt.toISOString());
  res.send(buffer);
  } catch (err) {
    console.error('PDF generation error', err);
    res.status(500).json({ error: 'PDF generation failed' });
  }
});

// Download all approved students CSV (admin only)
router.get('/approved/download', auth, async (req, res) => {
  if (!['admin','osta'].includes(req.user.role)) return res.status(403).json({ error: 'Forbidden' });
  try {
    const applications = await Application.find({ 
      status: 'approved'
    })
    .populate('studentId', 'name email studentId')
    .populate('universityId', 'name code')
    .populate('selectedField', 'name')
    .sort({ reviewedAt: -1 })
    .lean();

    // Generate CSV content
    const csvHeaders = 'Student Name,Student ID,Email,University,Department,Selected Field,Approved Date,Application ID\n';
    const csvRows = applications.map(app => {
      const studentName = (app.studentId?.name || 'Unknown').replace(/"/g, '""');
      const studentId = app.studentId?.studentId || 'Unknown';
      const email = app.studentId?.email || 'Unknown';
      const university = (app.universityId?.name || 'Unknown').replace(/"/g, '""');
      const department = (app.department || 'Unknown').replace(/"/g, '""');
      const selectedField = app.selectedField?.name || 'Not Selected';
      const approvedDate = app.reviewedAt ? new Date(app.reviewedAt).toLocaleDateString() : 'Unknown';
      const applicationId = app._id;
      
      return `"${studentName}","${studentId}","${email}","${university}","${department}","${selectedField}","${approvedDate}","${applicationId}"`;
    }).join('\n');

    const csvContent = csvHeaders + csvRows;
    const filename = `approved_students_${new Date().toISOString().split('T')[0]}.csv`;

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csvContent);
  } catch (e) {
    res.status(500).json({ error: 'failed_to_download_approved_students' });
  }
});

module.exports = router;
