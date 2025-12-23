const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

// Route imports
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const timerRoutes = require('./routes/timerRoutes');
const toolRoutes = require('./routes/toolRoutes');

// Create Express app
const app = express();

// ==================== MIDDLEWARE ====================
// Security headers
app.use(helmet());

// HTTP request logger
app.use(morgan('dev'));

// CORS configuration
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS']
}));

// Parse JSON request bodies
app.use(express.json());

// ==================== ROUTES ====================
// Welcome route
app.get('/', (req, res) => {
  res.json({ 
    message: 'Welcome to TaskVerse API!',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      auth: '/api/auth',
      tasks: '/api/tasks',
      timer: '/api/timer',
      tools: '/api/tools'
    }
  });
});

// Health check route
app.get('/health', (req, res) => {
  res.json({ 
    status: 'healthy',
    timestamp: new Date().toISOString(),
    database: mongoose.connection.readyState === 1 ? 'connected' : 'disconnected'
  });
});

// Authentication routes (NO auth middleware needed here)
app.use('/api/auth', authRoutes);

// Task routes (will use auth middleware internally)
app.use('/api/tasks', taskRoutes);

// Timer routes (will use auth middleware internally)
app.use('/api/timer', timerRoutes);

// Tool routes (will use auth middleware internally)
app.use('/api/tools', toolRoutes);

// ==================== 404 HANDLER ====================
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.originalUrl} not found`,
    suggestion: 'Try /api/auth/login or /api/tasks'
  });
});

// ==================== DATABASE CONNECTION ====================
const connectDB = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI, {
      useNewUrlParser: true,
      useUnifiedTopology: true,
    });
    console.log('✅ MongoDB connected successfully');
    
    const PORT = process.env.PORT || 5000;
    const server = app.listen(PORT, () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📝 Environment: ${process.env.NODE_ENV || 'development'}`);
      console.log(`🔗 API URL: http://localhost:${PORT}`);
      console.log(`🌐 CORS enabled for: http://localhost:3000`);
      console.log('📊 Morgan logging: ON');
    });
    
    server.on('error', (error) => {
      console.error('❌ Server error:', error);
    });
    
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1);
  }
};

// Start the server
connectDB();

module.exports = app;