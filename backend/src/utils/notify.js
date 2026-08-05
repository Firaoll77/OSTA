const Notification = require('../models/notification');

async function createNotification(userId, { type, title, message, action, related, priority, meta }) {
  const doc = new Notification({ userId, type, title, message, action, related, priority, meta });
  await doc.save();
  return doc;
}

async function markAsRead(userId, id) {
  const n = await Notification.findOne({ _id: id, userId });
  if (!n) return null;
  n.status = 'read';
  n.readAt = new Date();
  await n.save();
  return n;
}

async function markAsUnread(userId, id) {
  const n = await Notification.findOne({ _id: id, userId });
  if (!n) return null;
  n.status = 'unread';
  n.readAt = undefined;
  await n.save();
  return n;
}

module.exports = { createNotification, markAsRead, markAsUnread };
