const express = require('express');
const Notification = require('../models/notification');
const auth = require('../middleware/auth');
const router = express.Router();

// GET /notifications?status=unread|read|archived|all&limit=10
router.get('/', auth, async (req, res) => {
  try {
    const status = req.query.status || 'unread';
    const limit = Math.min(50, parseInt(req.query.limit || '10', 10) || 10);
    const q = { userId: req.user._id };
    if (status !== 'all') q.status = status;
    const list = await Notification.find(q).sort({ createdAt: -1 }).limit(limit).lean();
    const unreadCount = await Notification.countDocuments({ userId: req.user._id, status: 'unread' });
    res.json({ ok: true, notifications: list, unreadCount });
  } catch (e) {
    console.error('Notif list error', e);
    res.status(500).json({ error: 'failed_to_list_notifications' });
  }
});

// PATCH /notifications/:id/read
router.patch('/:id/read', auth, async (req, res) => {
  try {
    const n = await Notification.findOne({ _id: req.params.id, userId: req.user._id });
    if (!n) return res.status(404).json({ error: 'not_found' });
    n.status = 'read';
    n.readAt = new Date();
    await n.save();
    res.json({ ok: true, notification: n });
  } catch (e) {
    res.status(500).json({ error: 'failed_to_mark_read' });
  }
});

// PATCH /notifications/:id/unread
router.patch('/:id/unread', auth, async (req, res) => {
  try {
    const n = await Notification.findOne({ _id: req.params.id, userId: req.user._id });
    if (!n) return res.status(404).json({ error: 'not_found' });
    n.status = 'unread';
    n.readAt = undefined;
    await n.save();
    res.json({ ok: true, notification: n });
  } catch (e) {
    res.status(500).json({ error: 'failed_to_mark_unread' });
  }
});

// POST /notifications/mark-all-read
router.post('/mark-all-read', auth, async (req, res) => {
  try {
    await Notification.updateMany({ userId: req.user._id, status: 'unread' }, { $set: { status: 'read', readAt: new Date() } });
    res.json({ ok: true });
  } catch (e) {
    res.status(500).json({ error: 'failed_to_mark_all_read' });
  }
});

module.exports = router;
