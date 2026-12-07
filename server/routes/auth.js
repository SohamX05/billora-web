import crypto from 'node:crypto';
import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { User } from '../models/User.js';
import { Trial } from '../models/Trial.js';
import { Order } from '../models/Order.js';
import { env } from '../config/env.js';
import { cleanText, validateEmail, validatePassword } from '../utils/validation.js';
import { hashToken } from '../utils/keys.js';
import { sendPasswordResetEmail } from '../services/email.js';
import { clearSessionCookie, setSessionCookie, signSessionToken } from '../middleware/auth.js';

export const authRouter = Router();

async function linkExistingCustomerRecords(user) {
  const [trial, paidOrder] = await Promise.all([
    Trial.findOne({ email: user.email }).sort({ startedAt: -1 }),
    Order.findOne({ email: user.email, status: 'paid' }).sort({ createdAt: -1 }),
  ]);

  let changed = false;
  if (trial) {
    if (!trial.userId) {
      trial.userId = user._id;
      await trial.save();
    }
    if (!user.businessName) {
      user.businessName = trial.businessName;
      changed = true;
    }
    if (!user.phone) {
      user.phone = trial.phone;
      changed = true;
    }
    if (!user.state) {
      user.state = trial.state;
      changed = true;
    }
    if (user.licenceStatus === 'none' && !paidOrder) {
      user.licenceStatus = trial.effectiveStatus() === 'expired' ? 'expired' : 'trial';
      user.trialKey = trial.trialKey;
      user.trialExpiresAt = trial.expiresAt;
      user.platform = trial.platform;
      changed = true;
    }
  }

  if (paidOrder) {
    if (!paidOrder.userId) {
      paidOrder.userId = user._id;
      await paidOrder.save();
    }
    if (user.licenceStatus !== 'active' || user.licenceKey !== paidOrder.licenceKey) {
      user.licenceStatus = 'active';
      user.licenceKey = paidOrder.licenceKey;
      user.platform = paidOrder.platform;
      user.businessName = paidOrder.businessName || user.businessName;
      user.phone = paidOrder.phone || user.phone;
      user.state = paidOrder.state || user.state;
      changed = true;
    }
  }

  if (changed) {
    await user.save();
  }
}

authRouter.post('/register', async (req, res, next) => {
  try {
    const name = cleanText(req.body?.name);
    if (!name) return res.status(400).json({ message: 'Enter your full name.' });

    const emailRes = validateEmail(req.body?.email);
    if (emailRes.error) return res.status(400).json({ message: emailRes.error });

    const passRes = validatePassword(req.body?.password);
    if (passRes.error) return res.status(400).json({ message: passRes.error });

    if (emailRes.value === env.adminEmail) {
      return res.status(409).json({ message: 'This email address cannot be registered.' });
    }

    const existing = await User.findOne({ email: emailRes.value });
    if (existing) {
      return res.status(409).json({ message: 'An account with this email already exists. Please log in.' });
    }

    const passwordHash = await bcrypt.hash(passRes.value, 10);
    const user = await User.create({
      name,
      email: emailRes.value,
      role: 'customer',
      passwordHash,
      licenceStatus: 'none',
    });

    await linkExistingCustomerRecords(user);

    const token = signSessionToken({ sub: String(user._id), email: user.email, role: user.role, name: user.name });
    setSessionCookie(res, token);

    return res.status(201).json(user.toSafeProfile());
  } catch (err) {
    return next(err);
  }
});

authRouter.post('/login', async (req, res, next) => {
  try {
    const emailRes = validateEmail(req.body?.email);
    if (emailRes.error) return res.status(400).json({ message: emailRes.error });

    const password = String(req.body?.password ?? '');
    if (!password) return res.status(400).json({ message: 'Enter your password.' });

    if (emailRes.value === env.adminEmail) {
      if (!env.adminPasswordHash) {
        return res.status(503).json({
          message: 'Admin login is not configured on the server (set ADMIN_PASSWORD_HASH in server/.env).',
        });
      }
      const ok = await bcrypt.compare(password, env.adminPasswordHash);
      if (!ok) {
        return res.status(401).json({ message: 'Incorrect email or password.' });
      }
      const token = signSessionToken({ sub: 'admin', email: env.adminEmail, role: 'admin', name: env.adminName });
      setSessionCookie(res, token);
      return res.json({
        name: env.adminName,
        email: env.adminEmail,
        role: 'admin',
        licence: 'active',
      });
    }

    const user = await User.findOne({ email: emailRes.value });
    if (!user) {
      return res.status(401).json({ message: 'Incorrect email or password.' });
    }

    const match = await bcrypt.compare(password, user.passwordHash);
    if (!match) {
      return res.status(401).json({ message: 'Incorrect email or password.' });
    }

    await linkExistingCustomerRecords(user);

    const token = signSessionToken({ sub: String(user._id), email: user.email, role: user.role, name: user.name });
    setSessionCookie(res, token);

    return res.json(user.toSafeProfile());
  } catch (err) {
    return next(err);
  }
});

authRouter.post('/logout', (_req, res) => {
  clearSessionCookie(res);
  return res.json({ ok: true });
});

authRouter.get('/me', async (req, res, next) => {
  try {
    if (!req.user) {
      return res.json({ authenticated: false, user: null, trial: null, orders: [] });
    }

    if (req.user.role === 'admin') {
      return res.json({
        authenticated: true,
        user: {
          id: 'admin',
          name: env.adminName,
          email: env.adminEmail,
          role: 'admin',
          licence: 'active',
        },
        trial: null,
        orders: [],
      });
    }

    const user = await User.findById(req.user.sub);
    if (!user) {
      clearSessionCookie(res);
      return res.json({ authenticated: false, user: null, trial: null, orders: [] });
    }

    await linkExistingCustomerRecords(user);

    const [trial, orders] = await Promise.all([
      Trial.findOne({ email: user.email }).sort({ startedAt: -1 }),
      Order.find({ email: user.email }).sort({ createdAt: -1 }),
    ]);

    return res.json({
      authenticated: true,
      user: user.toSafeProfile(),
      trial: trial ? trial.toAdminRecord() : null,
      orders: orders.map((o) => o.toAdminRecord()),
    });
  } catch (err) {
    return next(err);
  }
});

authRouter.post('/forgot-password', async (req, res, next) => {
  try {
    const emailRes = validateEmail(req.body?.email);
    if (emailRes.error) return res.status(400).json({ message: emailRes.error });

    const genericMessage = 'If an account exists for that email, a password reset link has been sent.';
    const user = await User.findOne({ email: emailRes.value });
    if (!user) {
      return res.json({ message: genericMessage });
    }

    const rawToken = crypto.randomBytes(24).toString('hex');
    user.resetTokenHash = hashToken(rawToken);
    user.resetTokenExpiresAt = new Date(Date.now() + 60 * 60 * 1000);
    await user.save();

    const origin = env.clientOrigins[0] || 'http://localhost:5173';
    const resetUrl = `${origin}/#login?resetToken=${rawToken}`;

    sendPasswordResetEmail({
      name: user.name,
      email: user.email,
      resetUrl,
      token: rawToken,
    }).catch((err) => {
      console.error('[email] password reset failed:', err.message);
    });

    return res.json({ message: genericMessage });
  } catch (err) {
    return next(err);
  }
});

authRouter.post('/reset-password', async (req, res, next) => {
  try {
    const token = cleanText(req.body?.token);
    if (!token) return res.status(400).json({ message: 'Reset token is required.' });

    const passRes = validatePassword(req.body?.password);
    if (passRes.error) return res.status(400).json({ message: passRes.error });

    const user = await User.findOne({
      resetTokenHash: hashToken(token),
      resetTokenExpiresAt: { $gt: new Date() },
    });

    if (!user) {
      return res.status(400).json({ message: 'Reset link is invalid or has expired.' });
    }

    user.passwordHash = await bcrypt.hash(passRes.value, 10);
    user.resetTokenHash = null;
    user.resetTokenExpiresAt = null;
    await user.save();

    return res.json({ message: 'Password updated. You can now log in.' });
  } catch (err) {
    return next(err);
  }
});
