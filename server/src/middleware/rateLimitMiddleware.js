import rateLimit from 'express-rate-limit';

const jsonError = (req, res, options) =>
  res.status(options.statusCode).json({ message: options.message, errors: [] });

// Login: max 5 attempts per 15 minutes per IP.
export const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many login attempts. Please try again in 15 minutes.',
  handler: jsonError,
});

// General API: max 200 requests per 15 minutes per IP.
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 200,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many requests. Please slow down.',
  handler: jsonError,
});

// Manual "check now": max 20 checks per 5 minutes per IP.
export const checkNowLimiter = rateLimit({
  windowMs: 5 * 60 * 1000,
  max: 20,
  standardHeaders: true,
  legacyHeaders: false,
  message: 'Too many manual checks. Please wait a few minutes.',
  handler: jsonError,
});

export default apiLimiter;
