const express = require('express');
const router = express.Router();
const { 
  createTool, 
  getToolsByPage, 
  getToolsByType, 
  updateTool, 
  deleteTool 
} = require('../controllers/toolController');
const auth = require('../middleware/auth');

router.use(auth);

// General tool creation
router.post('/', createTool);

// Get tools for specific page
router.get('/page/:pageType', getToolsByPage);        // /api/tools/page/student

// Get specific tool type
router.get('/:pageType/:toolType', getToolsByType);  // /api/tools/student/studyPlanner

// Update and delete
router.route('/:id')
  .put(updateTool)
  .delete(deleteTool);

module.exports = router;