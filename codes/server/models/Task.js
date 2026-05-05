const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema({
  projectId:          { type: mongoose.Schema.Types.ObjectId, ref: 'Project', required: true },
  taskName:           { type: String, required: true },
  description:        { type: String },
  assignedTo:         { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  deadline:           { type: Date },
  status: {
    type: String,
    enum: ['pending', 'in-progress', 'completed'],
    default: 'pending'
  },
  progressPercentage: { type: Number, default: 0, min: 0, max: 100 },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
}, { timestamps: true });

module.exports = mongoose.model('Task', taskSchema);