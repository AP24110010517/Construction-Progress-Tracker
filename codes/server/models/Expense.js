const mongoose = require('mongoose');

const expenseSchema = new mongoose.Schema({
  projectId:   { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  amount:      { type: Number, required: true },
  description: { type: String, required: true },
  category: {
    type: String,
    enum: ['materials', 'labor', 'equipment', 'other'],
    default: 'other'
  },
  date:    { type: Date, default: Date.now },
  addedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
}, { timestamps: true });

module.exports = mongoose.model('Expense', expenseSchema);