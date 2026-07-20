import Task from '../models/Task.js';

// @desc    Get user tasks with filtering & sorting
// @route   GET /api/tasks
// @access  Private
export const getTasks = async (req, res) => {
  try {
    const { status, search, sortBy } = req.query;

    const filter = { user: req.user._id };

    // Filter by status if specified and not 'all'
    if (status && status !== 'all') {
      filter.status = status;
    }

    // Filter by search keyword (regex search on title or description)
    if (search && search.trim() !== '') {
      filter.$or = [
        { title: { $regex: search.trim(), $options: 'i' } },
        { description: { $regex: search.trim(), $options: 'i' } },
      ];
    }

    // Determine sort ordering
    let sortOption = { createdAt: -1 }; // Default: Newest first
    if (sortBy === 'createdAt-asc') {
      sortOption = { createdAt: 1 };
    } else if (sortBy === 'dueDate-asc') {
      sortOption = { dueDate: 1 };
    } else if (sortBy === 'dueDate-desc') {
      sortOption = { dueDate: -1 };
    } else if (sortBy === 'title-asc') {
      sortOption = { title: 1 };
    } else if (sortBy === 'title-desc') {
      sortOption = { title: -1 };
    }

    const tasks = await Task.find(filter).sort(sortOption);
    res.status(200).json(tasks);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Get single user task
// @route   GET /api/tasks/:id
// @access  Private
export const getTaskById = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Verify task owner
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    res.status(200).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Create new user task
// @route   POST /api/tasks
// @access  Private
export const createTask = async (req, res) => {
  const { title, description, status, dueDate } = req.body;
  if (!title) {
    return res.status(400).json({ message: 'Title is required' });
  }

  if (dueDate) {
    const selectedDate = new Date(dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
      return res.status(400).json({ message: 'Due date cannot be in the past' });
    }
  }

  try {
    const task = await Task.create({
      user: req.user._id,
      title,
      description,
      status,
      dueDate,
    });
    res.status(201).json(task);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Update user task
// @route   PUT /api/tasks/:id
// @access  Private
export const updateTask = async (req, res) => {
  const { dueDate } = req.body;
  if (dueDate) {
    const selectedDate = new Date(dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    if (selectedDate < today) {
      return res.status(400).json({ message: 'Due date cannot be in the past' });
    }
  }

  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Verify task owner
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    const updatedTask = await Task.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );
    res.status(200).json(updatedTask);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc    Delete user task
// @route   DELETE /api/tasks/:id
// @access  Private
export const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);
    if (!task) {
      return res.status(404).json({ message: 'Task not found' });
    }

    // Verify task owner
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(401).json({ message: 'Not authorized' });
    }

    await Task.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: 'Task removed successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
