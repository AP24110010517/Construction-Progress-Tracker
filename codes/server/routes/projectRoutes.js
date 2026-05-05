const express = require('express');
const router = express.Router();
const Project = require('../models/Project');
const Task = require('../models/Task');
const { protect, managerOnly } = require('../middleware/authMiddleware');

router.get('/', protect, async (req, res) => {
  try {
    const projects = await Project.find().populate('manager', 'name email');
    res.json(projects);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', protect, managerOnly, async (req, res) => {
  try {
    const project = await Project.create({ ...req.body, manager: req.user._id });
    res.status(201).json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/:id', protect, async (req, res) => {
  try {
    const project = await Project.findById(req.params.id)
      .populate('manager members', 'name email role');
    if (!project) return res.status(404).json({ message: 'Not found' });
    const tasks = await Task.find({ projectId: req.params.id });
    const completion = tasks.length
      ? Math.round(tasks.reduce((s, t) => s + t.progressPercentage, 0) / tasks.length)
      : 0;
    res.json({ ...project.toObject(), completion });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', protect, managerOnly, async (req, res) => {
  try {
    const project = await Project.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(project);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', protect, managerOnly, async (req, res) => {
  try {
    await Project.findByIdAndDelete(req.params.id);
    await Task.deleteMany({ projectId: req.params.id });
    res.json({ message: 'Project deleted' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;