const express = require('express');
const User = require('../models/user');
const Application = require('../models/application');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all students
router.get('/', auth, async (req, res) => {
  try {
    if (!['admin', 'osta'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { search, status } = req.query;
    let query = { role: 'student' };

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const students = await User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .limit(100);

    // Get application counts for each student
    const studentsWithStats = await Promise.all(
      students.map(async (student) => {
        const applicationCount = await Application.countDocuments({ studentId: student._id });
        const latestApplication = await Application.findOne({ studentId: student._id })
          .sort({ createdAt: -1 })
          .populate('universityId', 'name');
        
        return {
          ...student.toObject(),
          applicationCount,
          latestApplication: latestApplication ? {
            _id: latestApplication._id,
            status: latestApplication.status,
            university: latestApplication.universityId?.name,
            createdAt: latestApplication.createdAt
          } : null
        };
      })
    );

    res.json({ students: studentsWithStats });
  } catch (error) {
    console.error('Error fetching students:', error);
    res.status(500).json({ error: 'Failed to fetch students' });
  }
});

// Get student details
router.get('/:id', auth, async (req, res) => {
  try {
    if (!['admin', 'osta'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const student = await User.findById(req.params.id).select('-password');
    if (!student || student.role !== 'student') {
      return res.status(404).json({ error: 'Student not found' });
    }

    // Get all applications for this student
    const applications = await Application.find({ studentId: student._id })
      .populate('universityId', 'name')
      .sort({ createdAt: -1 });

    res.json({ 
      student: student.toObject(),
      applications
    });
  } catch (error) {
    console.error('Error fetching student details:', error);
    res.status(500).json({ error: 'Failed to fetch student details' });
  }
});

// Update student status (activate/deactivate)
router.patch('/:id/status', auth, async (req, res) => {
  try {
    if (!['admin', 'osta'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { active } = req.body;
    
    const student = await User.findById(req.params.id);
    if (!student || student.role !== 'student') {
      return res.status(404).json({ error: 'Student not found' });
    }

    student.active = active;
    await student.save();

    res.json({ message: `Student ${active ? 'activated' : 'deactivated'} successfully` });
  } catch (error) {
    console.error('Error updating student status:', error);
    res.status(500).json({ error: 'Failed to update student status' });
  }
});

// Get student statistics
router.get('/stats/overview', auth, async (req, res) => {
  try {
    if (!['admin', 'osta'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const totalStudents = await User.countDocuments({ role: 'student' });
    const activeStudents = await User.countDocuments({ role: 'student', active: true });
    
    // Students with applications
    const studentsWithApplications = await Application.distinct('studentId');
    const studentsWithApplicationsCount = studentsWithApplications.length;

    // Recent registrations (last 30 days)
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    const recentRegistrations = await User.countDocuments({
      role: 'student',
      createdAt: { $gte: thirtyDaysAgo }
    });

    // Top universities by student count
    const topUniversities = await Application.aggregate([
      {
        $lookup: {
          from: 'universities',
          localField: 'universityId',
          foreignField: '_id',
          as: 'university'
        }
      },
      {
        $unwind: '$university'
      },
      {
        $group: {
          _id: '$university._id',
          name: { $first: '$university.name' },
          studentCount: { $addToSet: '$studentId' }
        }
      },
      {
        $project: {
          name: 1,
          studentCount: { $size: '$studentCount' }
        }
      },
      {
        $sort: { studentCount: -1 }
      },
      {
        $limit: 5
      }
    ]);

    res.json({
      totalStudents,
      activeStudents,
      studentsWithApplications: studentsWithApplicationsCount,
      recentRegistrations,
      topUniversities
    });
  } catch (error) {
    console.error('Error fetching student stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

// Export students data
router.get('/export/csv', auth, async (req, res) => {
  try {
    if (!['admin', 'osta'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const students = await User.find({ role: 'student' })
      .select('-password')
      .sort({ createdAt: -1 });

    // Get application data for each student
    const studentsWithApplications = await Promise.all(
      students.map(async (student) => {
        const applications = await Application.find({ studentId: student._id })
          .populate('universityId', 'name')
          .sort({ createdAt: -1 });
        
        return {
          name: student.name,
          email: student.email,
          active: student.active ? 'Yes' : 'No',
          registeredAt: student.createdAt.toISOString().split('T')[0],
          applicationCount: applications.length,
          latestUniversity: applications[0]?.universityId?.name || 'None',
          latestApplicationStatus: applications[0]?.status || 'None'
        };
      })
    );

    // Generate CSV
    const csvHeaders = [
      'Name',
      'Email', 
      'Active',
      'Registered Date',
      'Applications Count',
      'Latest University',
      'Latest Application Status'
    ].join(',');

    const csvRows = studentsWithApplications.map(student => [
      `"${student.name}"`,
      `"${student.email}"`,
      student.active,
      student.registeredAt,
      student.applicationCount,
      `"${student.latestUniversity}"`,
      student.latestApplicationStatus
    ].join(','));

    const csvContent = [csvHeaders, ...csvRows].join('\n');

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename=students.csv');
    res.send(csvContent);
  } catch (error) {
    console.error('Error exporting students:', error);
    res.status(500).json({ error: 'Failed to export students data' });
  }
});

module.exports = router;
