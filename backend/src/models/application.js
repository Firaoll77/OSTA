const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  universityId: { type: mongoose.Schema.Types.ObjectId, ref: 'University', required: true },
  selectedField: { type: mongoose.Schema.Types.ObjectId, ref: 'Field' },
  department: { type: String },
  title: { type: String },
  startDateRequested: { type: Date },
  endDateRequested: { type: Date },
  status: { 
    type: String, 
    enum: ['draft','submitted','under_review','approved','rejected','requested_more_docs','pending_letter_upload'], 
    default: 'draft' 
  },
  comments: [{
    by: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    text: { type: String },
    at: { type: Date, default: Date.now }
  }],
  
  submittedAt: { type: Date },
  reviewedAt: { type: Date },
  decisionBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvedAt: { type: Date },
  approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  approvalLetterPath: { type: String }, // Path to uploaded approval letter
  letterDetails: { type: mongoose.Schema.Types.Mixed }, // Custom letter details
  pdfRecords: [{ // For generated PDFs
    hash: String,
    signature: String,
    issuedAt: Date,
    generatedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' }
  }],
  pdfVerifications: [{ // For PDF verification history
    hash: String,
    signature: String,
    verifiedAt: Date,
    verifiedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    status: { type: String, enum: ['valid','invalid','expired'] }
  }],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Application', applicationSchema);
