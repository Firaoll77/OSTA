const mongoose = require('mongoose');

const fieldSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String },
  quota: { type: Number, default: 0 },
  assignedCount: { type: Number, default: 0 },
  active: { type: Boolean, default: true },
  startDate: { type: Date }
}, { timestamps: true });

module.exports = mongoose.model('Field', fieldSchema);
