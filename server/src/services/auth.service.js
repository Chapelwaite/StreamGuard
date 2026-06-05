import jwt from 'jsonwebtoken';

import prisma from '../config/prisma.js';
import { env } from '../config/env.js';
import { hashPassword, comparePassword } from '../utils/hash.js';
import { HttpError } from '../middleware/errorHandler.js';

// Signs a JWT with the public user fields the rest of the app relies on.
export function signToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, fullName: user.fullName },
    env.jwtSecret,
    { expiresIn: env.jwtExpiresIn }
  );
}

// Creates a new user (+ default settings) and returns { user, token }.
export async function registerUser({ fullName, email, password }) {
  const normalizedEmail = String(email).trim().toLowerCase();

  const existing = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (existing) {
    throw new HttpError(409, 'An account with this email already exists');
  }

  const passwordHash = await hashPassword(password);

  const user = await prisma.user.create({
    data: {
      fullName: String(fullName).trim(),
      email: normalizedEmail,
      passwordHash,
      settings: {
        create: {
          defaultCheckIntervalSeconds: 60,
          timeoutSeconds: env.defaultTimeoutSeconds,
          degradedThresholdMs: env.defaultDegradedThresholdMs,
        },
      },
    },
    select: { id: true, fullName: true, email: true },
  });

  const token = signToken(user);
  return { user, token };
}

// Verifies credentials and returns { user, token }.
export async function loginUser({ email, password }) {
  const normalizedEmail = String(email).trim().toLowerCase();

  const user = await prisma.user.findUnique({ where: { email: normalizedEmail } });
  if (!user) {
    throw new HttpError(401, 'Invalid email or password');
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    throw new HttpError(401, 'Invalid email or password');
  }

  const publicUser = { id: user.id, fullName: user.fullName, email: user.email };
  const token = signToken(publicUser);
  return { user: publicUser, token };
}

export default { signToken, registerUser, loginUser };
