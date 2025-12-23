const TimerSession = require('../models/TimerSession');

// Create a timer session
const createTimerSession = async (req, res) => {
  try {
    const { timerType, duration, completed, tags, notes } = req.body;
    
    const timerSession = new TimerSession({
      user: req.user.id,
      timerType: timerType || 'custom',
      duration,
      completed: completed !== undefined ? completed : true,
      tags: tags || [],
      notes: notes || ''
    });
    
    await timerSession.save();
    res.status(201).json(timerSession);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get timer sessions with filters
const getTimerSessions = async (req, res) => {
  try {
    const { timerType, startDate, endDate } = req.query;
    const query = { user: req.user.id };
    
    if (timerType) {
      query.timerType = timerType;
    }
    
    if (startDate || endDate) {
      query.startTime = {};
      if (startDate) query.startTime.$gte = new Date(startDate);
      if (endDate) query.startTime.$lte = new Date(endDate);
    }
    
    const sessions = await TimerSession.find(query)
      .sort({ startTime: -1 })
      .limit(50);
    
    res.json(sessions);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get timer statistics
const getTimerStats = async (req, res) => {
  try {
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    // Total focus time
    const totalSessions = await TimerSession.countDocuments({ 
      user: req.user.id 
    });
    
    const totalTime = await TimerSession.aggregate([
      { $match: { user: req.user.id } },
      { $group: { _id: null, total: { $sum: '$duration' } } }
    ]);
    
    // Recent sessions (last 30 days)
    const recentSessions = await TimerSession.find({
      user: req.user.id,
      startTime: { $gte: thirtyDaysAgo }
    }).sort({ startTime: -1 });
    
    res.json({
      totalSessions,
      totalTimeSeconds: totalTime[0]?.total || 0,
      recentSessions: recentSessions.length
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  createTimerSession,
  getTimerSessions,
  getTimerStats
};