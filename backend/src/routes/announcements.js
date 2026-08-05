const express = require('express');
const Announcement = require('../models/announcement');
const auth = require('../middleware/auth');

const router = express.Router();

// Get all active announcements (public)
router.get('/', async (req, res) => {
  try {
    const announcements = await Announcement.find({ active: true })
      .sort({ priority: -1, createdAt: -1 })
      .populate('createdBy', 'name')
      .limit(50);

    res.json({ announcements });
  } catch (error) {
    console.error('Error fetching announcements:', error);
    res.status(500).json({ error: 'Failed to fetch announcements' });
  }
});

// Create new announcement (admin only)
router.post('/', auth, async (req, res) => {
  try {
    if (!['admin', 'osta'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { title, content, type, priority } = req.body;

    if (!title || !content) {
      return res.status(400).json({ error: 'Title and content are required' });
    }

    const announcement = new Announcement({
      title: title.trim(),
      content: content.trim(),
      type: type || 'info',
      priority: priority || 'medium',
      createdBy: req.user._id
    });

    await announcement.save();
    await announcement.populate('createdBy', 'name');

    res.status(201).json({ announcement });
  } catch (error) {
    console.error('Error creating announcement:', error);
    res.status(500).json({ error: 'Failed to create announcement' });
  }
});

// Update announcement (admin only)
router.put('/:id', auth, async (req, res) => {
  try {
    if (!['admin', 'osta'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const { title, content, type, priority, active } = req.body;

    const announcement = await Announcement.findByIdAndUpdate(
      req.params.id,
      {
        title: title?.trim(),
        content: content?.trim(),
        type,
        priority,
        active,
        updatedAt: new Date()
      },
      { new: true, runValidators: true }
    ).populate('createdBy', 'name');

    if (!announcement) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    res.json({ announcement });
  } catch (error) {
    console.error('Error updating announcement:', error);
    res.status(500).json({ error: 'Failed to update announcement' });
  }
});

// Delete announcement (admin only)
router.delete('/:id', auth, async (req, res) => {
  try {
    if (!['admin', 'osta'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const announcement = await Announcement.findByIdAndDelete(req.params.id);

    if (!announcement) {
      return res.status(404).json({ error: 'Announcement not found' });
    }

    res.json({ message: 'Announcement deleted successfully' });
  } catch (error) {
    console.error('Error deleting announcement:', error);
    res.status(500).json({ error: 'Failed to delete announcement' });
  }
});

// Get all announcements for admin (including inactive)
router.get('/admin/all', auth, async (req, res) => {
  try {
    if (!['admin', 'osta'].includes(req.user.role)) {
      return res.status(403).json({ error: 'Access denied' });
    }

    const announcements = await Announcement.find()
      .sort({ createdAt: -1 })
      .populate('createdBy', 'name')
      .limit(100);

    res.json({ announcements });
  } catch (error) {
    console.error('Error fetching admin announcements:', error);
    res.status(500).json({ error: 'Failed to fetch announcements' });
  }
});

module.exports = router;
