const express = require('express');
const University = require('../models/university');
const auth = require('../middleware/auth');

const router = express.Router();

// Public list of universities for dropdowns (no contact details)
router.get('/public', async (req, res) => {
  try {
    const universities = await University.find({})
      .select('name code verified')
      .sort({ name: 1 })
      .limit(200);

    res.json({ universities });
  } catch (error) {
    console.error('Error fetching public universities:', error);
    res.status(500).json({ error: 'Failed to fetch universities' });
  }
});

// Get all universities
router.get('/', auth, async (req, res) => {
  try {
    if (!['admin', 'osta'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { search, verified } = req.query;
    let query = {};

    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { code: { $regex: search, $options: 'i' } }
      ];
    }

    if (verified !== undefined) {
      query.verified = verified === 'true';
    }

    const universities = await University.find(query)
      .sort({ name: 1 })
      .limit(100);

    res.json({ universities });
  } catch (error) {
    console.error('Error fetching universities:', error);
    res.status(500).json({ error: 'Failed to fetch universities' });
  }
});

// Create new university
router.post('/', auth, async (req, res) => {
  try {
    if (!['admin', 'osta'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { name, code, contactEmail, contactPhone, verified } = req.body;

    if (!name || !code) {
      return res.status(400).json({ error: 'Name and code are required' });
    }

    // Check if university with same name or code exists
    const existing = await University.findOne({
      $or: [
        { name: { $regex: `^${name}$`, $options: 'i' } },
        { code: { $regex: `^${code}$`, $options: 'i' } }
      ]
    });

    if (existing) {
      return res.status(400).json({ error: 'University with this name or code already exists' });
    }

    const university = new University({
      name: name.trim(),
      code: code.trim().toUpperCase(),
      contactEmail: contactEmail?.trim(),
      contactPhone: contactPhone?.trim(),
      verified: verified || false
    });

    await university.save();
    res.status(201).json({ university });
  } catch (error) {
    console.error('Error creating university:', error);
    if (error.code === 11000) {
      res.status(400).json({ error: 'University code must be unique' });
    } else {
      res.status(500).json({ error: 'Failed to create university' });
    }
  }
});

// Update university
router.put('/:id', auth, async (req, res) => {
  try {
    if (!['admin', 'osta'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { name, code, contactEmail, contactPhone, verified } = req.body;

    if (!name || !code) {
      return res.status(400).json({ error: 'Name and code are required' });
    }

    // Check if another university with same name or code exists
    const existing = await University.findOne({
      _id: { $ne: req.params.id },
      $or: [
        { name: { $regex: `^${name}$`, $options: 'i' } },
        { code: { $regex: `^${code}$`, $options: 'i' } }
      ]
    });

    if (existing) {
      return res.status(400).json({ error: 'Another university with this name or code already exists' });
    }

    const university = await University.findByIdAndUpdate(
      req.params.id,
      {
        name: name.trim(),
        code: code.trim().toUpperCase(),
        contactEmail: contactEmail?.trim(),
        contactPhone: contactPhone?.trim(),
        verified: verified || false
      },
      { new: true, runValidators: true }
    );

    if (!university) {
      return res.status(404).json({ error: 'University not found' });
    }

    res.json({ university });
  } catch (error) {
    console.error('Error updating university:', error);
    if (error.code === 11000) {
      res.status(400).json({ error: 'University code must be unique' });
    } else {
      res.status(500).json({ error: 'Failed to update university' });
    }
  }
});

// Delete university
router.delete('/:id', auth, async (req, res) => {
  try {
    if (!['admin', 'osta'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    // Check if university has applications
    const Application = require('../models/application');
    const applicationCount = await Application.countDocuments({ universityId: req.params.id });

    if (applicationCount > 0) {
      return res.status(400).json({ 
        error: `Cannot delete university. It has ${applicationCount} associated applications.` 
      });
    }

    const university = await University.findByIdAndDelete(req.params.id);

    if (!university) {
      return res.status(404).json({ error: 'University not found' });
    }

    res.json({ message: 'University deleted successfully' });
  } catch (error) {
    console.error('Error deleting university:', error);
    res.status(500).json({ error: 'Failed to delete university' });
  }
});

// Get university statistics
router.get('/stats', auth, async (req, res) => {
  try {
    if (!['admin', 'osta'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const Application = require('../models/application');

    const totalUniversities = await University.countDocuments();
    const verifiedUniversities = await University.countDocuments({ verified: true });
    
    // Get universities with application counts
    const universitiesWithStats = await University.aggregate([
      {
        $lookup: {
          from: 'applications',
          localField: '_id',
          foreignField: 'universityId',
          as: 'applications'
        }
      },
      {
        $project: {
          name: 1,
          code: 1,
          verified: 1,
          applicationCount: { $size: '$applications' }
        }
      },
      {
        $sort: { applicationCount: -1 }
      },
      {
        $limit: 10
      }
    ]);

    res.json({
      totalUniversities,
      verifiedUniversities,
      topUniversities: universitiesWithStats
    });
  } catch (error) {
    console.error('Error fetching university stats:', error);
    res.status(500).json({ error: 'Failed to fetch statistics' });
  }
});

module.exports = router;
