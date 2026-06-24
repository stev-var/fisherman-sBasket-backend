const jwt = require('jsonwebtoken');
require('dotenv').config();

const userAuthMiddleware = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  
  if (!authHeader) {
    return res.status(401).json({ message: 'Access Denied: No Authorization header provided.' });
  }

  const parts = authHeader.split(' ');
  if (parts.length !== 2 || parts[0] !== 'Bearer') {
    return res.status(401).json({ message: 'Access Denied: Token format must be Bearer <token>.' });
  }

  const token = parts[1];

  try {
    const verified = jwt.verify(token, process.env.JWT_SECRET || 'FISHERMANS_DEFAULT_SECRET_KEY');
    
    // Ensure this is a user token (check for user-specific claims if needed)
    if (verified.role && verified.role === 'admin') {
      return res.status(403).json({ message: 'Access Denied: Admin token not allowed for user routes.' });
    }
    
    req.user = verified; // Contains { id, email, role: 'user' }
    req.token = token;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Access Denied: Invalid or expired token.' });
  }
};

module.exports = userAuthMiddleware;
