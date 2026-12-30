const mongoose = require('mongoose');

const documentSchema = new mongoose.Schema({
  applicationId: { type: mongoose.Schema.Types.ObjectId, ref: 'Application', required: true },
  uploaderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  filename: { type: String, required: true },
  mimeType: { type: String },
  size: { type: Number },
  storagePath: { type: String, required: true },
  storageProvider: { type: String, enum: ['local', 'supabase'], default: 'local' },
  docType: { type: String, enum: ['id_card','transcript','uni_form','other'], default: 'other' },
  uploadedAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Document', documentSchema);
