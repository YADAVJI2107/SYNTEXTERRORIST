const jwt = require('jsonwebtoken');

// Simple authentication middleware for SYNTEX TERRORIST
const authMiddleware = (req, res, next) => {
  // Get token from header
  const token = req.header('x-auth-token');
  
  // Check if not token
  if (!token) {
    return res.status(401).json({ msg: 'No token, authorization denied' });
  }
  
  // Verify token
  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'syntex_terrorist_secret');
    req.user = decoded.user;
    next();
  } catch (err) {
    res.status(401).json({ msg: 'Token is not valid' });
  }
};

// Generate auth token
const generateAuthToken = (userId) => {
  return jwt.sign(
    { user: { id: userId } },
    process.env.JWT_SECRET || 'syntex_terrorist_secret',
    { expiresIn: '24h' }
  );
};

// API key authentication for system-to-system communication
const apiKeyAuth = (req, res, next) => {
  const apiKey = req.header('x-api-key');
  
  if (!apiKey) {
    return res.status(401).json({ msg: 'API key required' });
  }
  
  // In a real implementation, you would validate against a database
  if (apiKey !== process.env.SYNTEX_API_KEY) {
    return res.status(401).json({ msg: 'Invalid API key' });
  }
  
  next();
};

// Rate limiting for sensitive endpoints
const createRateLimit = (windowMs, max, message) => {
  return rateLimit({
    windowMs,
    max,
    message: { error: message || 'Too many requests, please try again later.' },
    standardHeaders: true,
    legacyHeaders: false,
  });
};

module.exports = {
  authMiddleware,
  generateAuthToken,
  apiKeyAuth,
  createRateLimit
};