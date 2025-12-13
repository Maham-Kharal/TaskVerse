const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');

// Create Express app
const app = express();

// ==================== MIDDLEWARE ====================
// Security headers (protects against common attacks)
app.use(helmet());

// HTTP request logger (shows requests in console)
app.use(morgan('dev'));

// CORS configuration (allows frontend to connect)
app.use(cors({
  origin: 'http://localhost:3000', // Your React app will run here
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
      tasks: '/api/tasks'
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

// Authentication routes
app.use('/api/auth', authRoutes);

// Task routes (protected routes)
app.use('/api/tasks', taskRoutes);

// ==================== 404 HANDLER ====================
// This catches all undefined routes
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
    
    // Handle server errors
    server.on('error', (error) => {
      console.error('❌ Server error:', error);
    });
    
  } catch (error) {
    console.error('❌ MongoDB connection error:', error);
    process.exit(1); // Exit with failure
  }
};

// Start the server
connectDB();

module.exports = app;