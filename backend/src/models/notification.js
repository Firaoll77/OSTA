const mongoose = require('mongoose');

const notificationSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', index: true, required: true },
  type: { type: String, enum: [
    'application_submitted',
    'application_approved',
    'application_rejected',
    'application_more_docs_requested',
    'letter_ready',
    'field_selection_open',
    'field_selection_deadline',
    'placement_assigned',
    // Admin-focused
    'admin_new_application',
    'admin_document_uploaded',
    'admin_field_quota',
    'admin_student_accepted_placement'
  ], required: true },
  title: { type: String, required: true },
  message: { type: String, required: true },
  status: { type: String, enum: ['unread', 'read', 'archived'], default: 'unread', index: true },
  action: {
    label: { type: String },
    url: { type: String }
  },
  related: {
    applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application' },
    fieldId: { type: mongoose.Schema.Types.ObjectId },
    placementId: { type: mongoose.Schema.Types.ObjectId }
  },
  priority: { type: String, enum: ['low', 'normal', 'high'], default: 'normal' },
  readAt: { type: Date },
  meta: { type: mongoose.Schema.Types.Mixed }
}, { timestamps: { createdAt: true, updatedAt: true } });

module.exports = mongoose.model('Notification', notificationSchema);
