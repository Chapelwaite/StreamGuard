import prisma from '../config/prisma.js';
import { env } from '../config/env.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../middleware/errorHandler.js';
import { hashPassword, comparePassword } from '../utils/hash.js';

// GET /api/user/settings -> { settings }  (upserts defaults if missing)
export const getSettings = asyncHandler(async (req, res) => {
  const settings = await prisma.userSettings.upsert({
    where: { userId: req.user.id },
    update: {},
    create: {
      userId: req.user.id,
      defaultCheckIntervalSeconds: 60,
      timeoutSeconds: env.defaultTimeoutSeconds,
      degradedThresholdMs: env.defaultDegradedThresholdMs,
    },
  });

  res.status(200).json({ settings });
});

// PUT /api/user/settings -> { settings }
export const updateSettings = asyncHandler(async (req, res) => {
  const { defaultCheckIntervalSeconds, timeoutSeconds, degradedThresholdMs } = req.body;

  const data = {};
  if (defaultCheckIntervalSeconds !== undefined) {
    data.defaultCheckIntervalSeconds = Number(defaultCheckIntervalSeconds);
  }
  if (timeoutSeconds !== undefined) {
    data.timeoutSeconds = Number(timeoutSeconds);
  }
  if (degradedThresholdMs !== undefined) {
    data.degradedThresholdMs = Number(degradedThresholdMs);
  }

  const settings = await prisma.userSettings.upsert({
    where: { userId: req.user.id },
    update: data,
    create: {
      userId: req.user.id,
      defaultCheckIntervalSeconds:
        data.defaultCheckIntervalSeconds ?? 60,
      timeoutSeconds: data.timeoutSeconds ?? env.defaultTimeoutSeconds,
      degradedThresholdMs: data.degradedThresholdMs ?? env.defaultDegradedThresholdMs,
    },
  });

  res.status(200).json({ settings });
});

// PUT /api/user/profile -> { user }
export const updateProfile = asyncHandler(async (req, res) => {
  const { fullName, email } = req.body;

  const data = {};
  if (fullName !== undefined) {
    data.fullName = String(fullName).trim();
  }
  if (email !== undefined) {
    const normalizedEmail = String(email).trim().toLowerCase();
    const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
    if (existing && existing.id !== req.user.id) {
      throw new HttpError(409, 'An account with this email already exists');
    }
    data.email = normalizedEmail;
  }

  const user = await prisma.user.update({
    where: { id: req.user.id },
    data,
    select: { id: true, fullName: true, email: true, createdAt: true },
  });

  res.status(200).json({ user });
});

// PUT /api/user/password -> { message }
export const updatePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await prisma.user.findUnique({ where: { id: req.user.id } });
  if (!user) {
    throw new HttpError(404, 'User not found');
  }

  const valid = await comparePassword(currentPassword, user.passwordHash);
  if (!valid) {
    throw new HttpError(401, 'Current password is incorrect');
  }

  const passwordHash = await hashPassword(newPassword);
  await prisma.user.update({
    where: { id: req.user.id },
    data: { passwordHash },
  });

  res.status(200).json({ message: 'Password updated successfully' });
});

export default { getSettings, updateSettings, updateProfile, updatePassword };
