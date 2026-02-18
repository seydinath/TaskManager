const Task = require('../models/Task');
const AppError = require('../utils/AppError');
const catchAsync = require('../utils/catchAsync');

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
exports.createTask = catchAsync(async (req, res, next) => {
  const { title, description, priority, dueDate } = req.body;

  // Validation
  if (!title) {
    return next(new AppError('Please provide a task title', 400));
  }

  const task = await Task.create({
    title,
    description,
    priority,
    dueDate,
    user: req.user.id
  });

  res.status(201).json({
    success: true,
    message: 'Task created successfully',
    task
  });
});

// @desc    Get all user tasks
// @route   GET /api/tasks
// @access  Private
exports.getTasks = catchAsync(async (req, res, next) => {
  const { completed, priority, sortBy = '-createdAt' } = req.query;

  // Build filter
  let filter = { user: req.user.id };

  if (completed !== undefined) {
    filter.completed = completed === 'true';
  }

  if (priority) {
    filter.priority = priority;
  }

  const tasks = await Task.find(filter).sort(sortBy);

  res.status(200).json({
    success: true,
    count: tasks.length,
    tasks
  });
});

// @desc    Get single task
// @route   GET /api/tasks/:id
// @access  Private
exports.getTask = catchAsync(async (req, res, next) => {
  const task = await Task.findById(req.params.id).populate('user', 'email name');

  if (!task) {
    return next(new AppError('Task not found', 404));
  }

  // Check ownership
  if (task.user._id.toString() !== req.user.id.toString()) {
    return next(new AppError('Not authorized to access this task', 403));
  }

  res.status(200).json({
    success: true,
    task
  });
});

// @desc    Update task
// @route   PATCH /api/tasks/:id
// @access  Private
exports.updateTask = catchAsync(async (req, res, next) => {
  let task = await Task.findById(req.params.id);

  if (!task) {
    return next(new AppError('Task not found', 404));
  }

  // Check ownership
  if (task.user.toString() !== req.user.id.toString()) {
    return next(new AppError('Not authorized to update this task', 403));
  }

  // Allowed fields to update
  const allowedFields = ['title', 'description', 'completed', 'priority', 'dueDate'];
  const updates = {};

  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) {
      updates[field] = req.body[field];
    }
  });

  // Validate before updating
  if (updates.title === '') {
    return next(new AppError('Title cannot be empty', 400));
  }

  task = await Task.findByIdAndUpdate(req.params.id, updates, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    message: 'Task updated successfully',
    task
  });
});

// @desc    Delete task
// @route   DELETE /api/tasks/:id
// @access  Private
exports.deleteTask = catchAsync(async (req, res, next) => {
  const task = await Task.findById(req.params.id);

  if (!task) {
    return next(new AppError('Task not found', 404));
  }

  // Check ownership
  if (task.user.toString() !== req.user.id.toString()) {
    return next(new AppError('Not authorized to delete this task', 403));
  }

  await Task.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    message: 'Task deleted successfully'
  });
});

// @desc    Toggle task completion status
// @route   PATCH /api/tasks/:id/toggle
// @access  Private
exports.toggleTask = catchAsync(async (req, res, next) => {
  let task = await Task.findById(req.params.id);

  if (!task) {
    return next(new AppError('Task not found', 404));
  }

  // Check ownership
  if (task.user.toString() !== req.user.id.toString()) {
    return next(new AppError('Not authorized to update this task', 403));
  }

  task.completed = !task.completed;
  await task.save();

  res.status(200).json({
    success: true,
    message: 'Task status updated',
    task
  });
});
