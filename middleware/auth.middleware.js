import jwt from 'jsonwebtoken';
import User from '../models/user.model.js';

export const protect = async (req, res, next) => {
  if (
    !req.headers.authorization ||
    !req.headers.authorization.startsWith('Bearer ')
  ) {
    return res.status(401).json({ message: 'Not authorized, no token provided' });
  }

  try {
    // Get token from header
    const token = req.headers.authorization.split(' ')[1];

    // Handles cases where token is 'null', 'undefined', or empty after split
    if (!token || token === 'null' || token === 'undefined') {
      return res.status(401).json({ message: 'Not authorized, token is malformed' });
    }

    // Verify token
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Get user from the token and attach to request
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return res.status(401).json({ message: 'Not authorized, user not found' });
    }

    next();
  } catch (error) {
    // Catches errors from jwt.verify (e.g., expired, malformed)
    console.error(error);
    return res.status(401).json({ message: 'Not authorized, token failed' });
  }
};