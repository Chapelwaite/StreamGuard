import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';

// Verifies the Bearer JWT and attaches { id, email, fullName } to req.user.
export function authMiddleware(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7).trim() : null;

  if (!token) {
    return res.status(401).json({ message: 'Authentication required', errors: [] });
  }

  try {
    const decoded = jwt.verify(token, env.jwtSecret);
    req.user = {
      id: decoded.id,
      email: decoded.email,
      fullName: decoded.fullName,
    };
    return next();
  } catch {
    return res.status(401).json({ message: 'Invalid or expired token', errors: [] });
  }
}

export default authMiddleware;
