import prisma from '../config/prisma.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../middleware/errorHandler.js';
import { registerUser, loginUser } from '../services/auth.service.js';

// POST /api/auth/register -> 201 { token, user:{ id, fullName, email } }
export const register = asyncHandler(async (req, res) => {
  const { fullName, email, password } = req.body;
  const { user, token } = await registerUser({ fullName, email, password });
  res.status(201).json({ token, user });
});

// POST /api/auth/login -> 200 { token, user:{ id, fullName, email } }
export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;
  const { user, token } = await loginUser({ email, password });
  res.status(200).json({ token, user });
});

// GET /api/auth/me -> 200 { user:{ id, fullName, email, createdAt } }
export const me = asyncHandler(async (req, res) => {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, fullName: true, email: true, createdAt: true },
  });

  if (!user) {
    throw new HttpError(404, 'User not found');
  }

  res.status(200).json({ user });
});

export default { register, login, me };
