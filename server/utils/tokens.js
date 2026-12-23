import jwt from 'jsonwebtoken';

const ACCESS_SECRET = () =>
  process.env.JWT_ACCESS_SECRET || 'fallback_access_secret_dev_only';
const REFRESH_SECRET = () =>
  process.env.JWT_REFRESH_SECRET || 'fallback_refresh_secret_dev_only';

export function signAccessToken(userId) {
  return jwt.sign({ sub: userId.toString() }, ACCESS_SECRET(), {
    expiresIn: process.env.JWT_ACCESS_EXPIRES_IN || '15m',
  });
}

export function signRefreshToken(userId) {
  return jwt.sign({ sub: userId.toString() }, REFRESH_SECRET(), {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN || '7d',
  });
}

export function verifyAccessToken(token) {
  return jwt.verify(token, ACCESS_SECRET());
}

export function verifyRefreshToken(token) {
  return jwt.verify(token, REFRESH_SECRET());
}

export function getRefreshCookieOptions() {
  const isProd = process.env.NODE_ENV === 'production';
  return {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? 'strict' : 'lax',
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/api/auth',
  };
}
