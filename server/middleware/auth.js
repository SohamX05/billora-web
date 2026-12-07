import jwt from 'jsonwebtoken';
import { env, requireJwtSecret } from '../config/env.js';

export function signSessionToken(payload) {
  return jwt.sign(payload, requireJwtSecret(), { expiresIn: '7d' });
}

export function setSessionCookie(res, token) {
  res.cookie(env.cookieName, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd || env.isVercel,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

export function clearSessionCookie(res) {
  res.clearCookie(env.cookieName, {
    httpOnly: true,
    sameSite: 'lax',
    secure: env.isProd || env.isVercel,
    path: '/',
  });
}

export function attachUser(req, _res, next) {
  const token = req.cookies?.[env.cookieName];
  if (!token) {
    req.user = null;
    return next();
  }
  try {
    req.user = jwt.verify(token, requireJwtSecret());
  } catch {
    req.user = null;
  }
  return next();
}

export function requireAuth(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Please log in to continue.' });
  }
  return next();
}

export function requireAdmin(req, res, next) {
  if (!req.user) {
    return res.status(401).json({ message: 'Admin authentication required.' });
  }
  if (req.user.role !== 'admin') {
    return res.status(403).json({ message: 'You do not have permission to view the admin dashboard.' });
  }
  return next();
}
