import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const extractBearerToken = (req) => {
  const authHeader = req.headers.authorization;
  if (authHeader && authHeader.startsWith('Bearer ')) {
    return authHeader.slice(7).trim();
  }
  return null;
};

/**
 * Requires a valid Bearer JWT and attaches the authenticated user to req.user.
 */
export const protect = async (req, res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    return res.status(401).json({ error: 'Not authorized: missing Bearer token' });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    if (!user) {
      return res.status(401).json({ error: 'Not authorized: user no longer exists' });
    }

    req.user = user;
    next();
  } catch {
    return res.status(401).json({ error: 'Not authorized: invalid or expired token' });
  }
};

/**
 * Attaches req.user when a valid Bearer JWT is provided, or proceeds as guest.
 */
export const optionalAuth = async (req, res, next) => {
  const token = extractBearerToken(req);
  if (!token) {
    req.user = null;
    return next();
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).select('-password');
    req.user = user || null;
  } catch {
    req.user = null;
  }

  next();
};
