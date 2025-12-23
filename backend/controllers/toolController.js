const BaseTool = require('../models/BaseTool');

// Create a tool for any page
const createTool = async (req, res) => {
  try {
    const { pageType, toolType, title, description, data } = req.body;
    
    const tool = new BaseTool({
      user: req.user.id,
      pageType,
      toolType,
      title,
      description: description || '',
      data: data || {}
    });
    
    await tool.save();
    res.status(201).json(tool);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get tools for a specific page
const getToolsByPage = async (req, res) => {
  try {
    const { pageType } = req.params;
    const validPages = ['student', 'home', 'business', 'personal', 'fitness'];
    
    if (!validPages.includes(pageType)) {
      return res.status(400).json({ error: 'Invalid page type' });
    }
    
    const tools = await BaseTool.find({
      user: req.user.id,
      pageType
    }).sort({ createdAt: -1 });
    
    res.json(tools);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get specific tool by type
const getToolsByType = async (req, res) => {
  try {
    const { pageType, toolType } = req.params;
    
    const tools = await BaseTool.find({
      user: req.user.id,
      pageType,
      toolType
    }).sort({ createdAt: -1 });
    
    res.json(tools);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update a tool
const updateTool = async (req, res) => {
  try {
    const { title, description, data, isActive } = req.body;
    const tool = await BaseTool.findById(req.params.id);
    
    if (!tool) {
      return res.status(404).json({ error: 'Tool not found' });
    }
    
    if (tool.user.toString() !== req.user.id) {
      return res.status(401).json({ error: 'Not authorized' });
    }
    
    tool.title = title || tool.title;
    tool.description = description !== undefined ? description : tool.description;
    tool.data = data || tool.data;
    tool.isActive = isActive !== undefined ? isActive : tool.isActive;
    
    await tool.save();
    res.json(tool);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete a tool
const deleteTool = async (req, res) => {
  try {
    const tool = await BaseTool.findById(req.params.id);
    
    if (!tool) {
      return res.status(404).json({ error: 'Tool not found' });
    }
    
    if (tool.user.toString() !== req.user.id) {
      return res.status(401).json({ error: 'Not authorized' });
    }
    
    await tool.deleteOne();
    res.json({ message: 'Tool deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createTool,
  getToolsByPage,
  getToolsByType,
  updateTool,
  deleteTool
};