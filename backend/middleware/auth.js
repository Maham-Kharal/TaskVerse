const jwt = require('jsonwebtoken');

const protect = async (req, res, next) => {
  let token;

  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    try {
      // Get token from header
      token = req.headers.authorization.split(' ')[1];

      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);

      // Add user ID to request object - CHANGE THIS LINE
      req.user = { id: decoded.id };  // Changed from req.userId = decoded.id

      next(); // Continue to the next middleware/controller
    } catch (error) {
      console.error('Token verification error:', error);
      return res.status(401).json({ 
        success: false,
        message: 'Not authorized, token failed'
      });
    }
  }

  if (!token) {
    return res.status(401).json({   
      success: false,
      message: 'Not authorized, no token'
    });
  }
};

module.exports = { protect };