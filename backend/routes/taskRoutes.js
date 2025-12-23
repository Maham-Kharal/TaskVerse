const express = require('express');
const router = express.Router();

const { 
  getTasks, 
  createTask, 
  updateTask, 
  deleteTask,
  getTasksByCategory,
  getCategoryStats 
} = require('../controllers/taskController');

const auth = require('../middleware/auth');

/* 🔐 Apply auth middleware to ALL routes */
router.use(auth);

/* 📌 SPECIAL ROUTES (must come FIRST) */
router.get('/category/:category', getTasksByCategory); 
// example: /api/tasks/category/business

router.get('/stats/categories', getCategoryStats);    
// example: /api/tasks/stats/categories

/* 📌 NORMAL CRUD ROUTES */
router.route('/')
  .get(getTasks)
  .post(createTask);

router.route('/:id')
  .put(updateTask)
  .delete(deleteTask);

module.exports = router;
