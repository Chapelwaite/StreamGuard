import dotenv from 'dotenv';

dotenv.config();

function required(name, fallback) {
  const value = process.env[name] ?? fallback;
  if (value === undefined || value === '') {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export const env = {
  nodeEnv: process.env.NODE_ENV || 'development',
  port: Number(process.env.PORT || 5000),
  databaseUrl: required('DATABASE_URL', 'postgresql://postgres:postgres@localhost:5432/streamguard'),
  jwtSecret: required('JWT_SECRET', 'change_this_secret'),
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
  clientUrl: process.env.CLIENT_URL || 'http://localhost:5173',
  defaultTimeoutSeconds: Number(process.env.DEFAULT_TIMEOUT_SECONDS || 8),
  defaultDegradedThresholdMs: Number(process.env.DEFAULT_DEGRADED_THRESHOLD_MS || 3000),
};

export default env;
