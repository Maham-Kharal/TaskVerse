const Task = require('../models/Task');

// Get all tasks for a user (with category filter)
const getTasks = async (req, res) => {
  try {
    const { category } = req.query;
    const query = { user: req.user.id };
    
    // Add category filter if provided
    if (category && ['student', 'home', 'business', 'personal', 'fitness', 'general'].includes(category)) {
      query.category = category;
    }
    
    const tasks = await Task.find(query).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create a new task with category support
const createTask = async (req, res) => {
  try {
    const { title, description, priority, dueDate, category, toolType, toolData } = req.body;
    
    const task = new Task({
      user: req.user.id,
      title,
      description,
      priority,
      dueDate: dueDate || null,
      category: category || 'general',
      toolType: toolType || 'generalTask',
      toolData: toolData || {}
    });
    
    await task.save();
    res.status(201).json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update a task
const updateTask = async (req, res) => {
  try {
    const { title, description, completed, priority, dueDate, category, toolData } = req.body;
    const task = await Task.findById(req.params.id);
    
    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }
    
    if (task.user.toString() !== req.user.id) {
      return res.status(401).json({ error: 'Not authorized' });
    }
    
    // Update fields
    task.title = title || task.title;
    task.description = description !== undefined ? description : task.description;
    task.completed = completed !== undefined ? completed : task.completed;
    task.priority = priority || task.priority;
    task.dueDate = dueDate !== undefined ? dueDate : task.dueDate;
    task.category = category || task.category;
    task.toolData = toolData || task.toolData;
    
    await task.save();
    res.json(task);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
// DELETE a task
const deleteTask = async (req, res) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({ error: 'Task not found' });
    }

    if (task.user.toString() !== req.user.id) {
      return res.status(401).json({ error: 'Not authorized' });
    }

    await task.deleteOne();
    res.json({ success: true, message: 'Task deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


// Get tasks by category (new endpoint for your pages)
const getTasksByCategory = async (req, res) => {
  try {
    const { category } = req.params;
    const validCategories = ['student', 'home', 'business', 'personal', 'fitness'];
    
    if (!validCategories.includes(category)) {
      return res.status(400).json({ error: 'Invalid category' });
    }
    
    const tasks = await Task.find({
      user: req.user.id,
      category
    }).sort({ createdAt: -1 });
    
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get statistics by category (for dashboard)
const getCategoryStats = async (req, res) => {
  try {
    const categories = ['student', 'home', 'business', 'personal', 'fitness', 'general'];
    const stats = {};
    
    for (const category of categories) {
      const total = await Task.countDocuments({ user: req.user.id, category });
      const completed = await Task.countDocuments({ 
        user: req.user.id, 
        category, 
        completed: true 
      });
      
      stats[category] = { total, completed };
    }
    
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getTasks,
  createTask,
  updateTask,
  deleteTask,          // ✅ NOW EXISTS
  getTasksByCategory,
  getCategoryStats
};