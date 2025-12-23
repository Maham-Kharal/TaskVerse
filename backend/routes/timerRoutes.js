const express = require('express');
const router = express.Router();
const { 
  createTimerSession, 
  getTimerSessions, 
  getTimerStats 
} = require('../controllers/timerController');
const auth = require('../middleware/auth');

router.use(auth);

router.route('/')
  .post(createTimerSession)
  .get(getTimerSessions);

router.get('/stats', getTimerStats);

module.exports = router;