import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Trial } from '../models/Trial.js';
import { User } from '../models/User.js';
import { pricingConfig } from '../config/pricing.js';
import { env } from '../config/env.js';
import { validateTrialInput } from '../utils/validation.js';
import { generatePublicId, generateTrialKey } from '../utils/keys.js';
import { sendTrialWelcomeEmail } from '../services/email.js';
import { setSessionCookie, signSessionToken } from '../middleware/auth.js';

export const trialsRouter = Router();

trialsRouter.post('/', async (req, res, next) => {
  try {
    const parsed = validateTrialInput(req.body);
    if (parsed.error) {
      return res.status(400).json({ message: parsed.error });
    }
    const data = parsed.data;

    const existingTrial = await Trial.findOne({
      $or: [{ email: data.email }, { phone: data.phone }],
    });
    if (existingTrial) {
      return res.status(409).json({
        message: 'A free trial has already been used for this email address or mobile number.',
      });
    }

    let user = await User.findOne({ email: data.email });
    if (user && data.password && (!req.user || req.user.email !== data.email)) {
      return res.status(409).json({
        message: 'An account with this email already exists. Log in first or leave the password field blank.',
      });
    }

    const startedAt = new Date();
    const expiresAt = new Date(startedAt.getTime() + pricingConfig.trialDays * 86_400_000);
    const trialId = generatePublicId('T');
    const trialKey = generateTrialKey();

    let accountCreated = false;
    if (!user && data.password) {
      if (data.email === env.adminEmail) {
        return res.status(409).json({ message: 'This email address is reserved.' });
      }
      const passwordHash = await bcrypt.hash(data.password, 10);
      user = await User.create({
        name: data.name,
        email: data.email,
        phone: data.phone,
        businessName: data.businessName,
        state: data.state,
        gstin: data.gstin,
        platform: data.platform,
        role: 'customer',
        passwordHash,
        licenceStatus: 'trial',
        trialKey,
        trialExpiresAt: expiresAt,
      });
      const token = signSessionToken({ sub: String(user._id), email: user.email, role: user.role, name: user.name });
      setSessionCookie(res, token);
      accountCreated = true;
    } else if (user) {
      if (user.licenceStatus !== 'active' && !user.licenceKey) {
        user.licenceStatus = 'trial';
        user.trialKey = trialKey;
        user.trialExpiresAt = expiresAt;
      }
      user.platform = data.platform;
      if (!user.phone) user.phone = data.phone;
      if (!user.businessName) user.businessName = data.businessName;
      if (!user.state) user.state = data.state;
      if (!user.gstin && data.gstin) user.gstin = data.gstin;
      await user.save();
    }

    const trial = await Trial.create({
      trialId,
      name: data.name,
      email: data.email,
      phone: data.phone,
      businessName: data.businessName,
      businessType: data.businessType,
      state: data.state,
      gstin: data.gstin,
      platform: data.platform,
      trialKey,
      startedAt,
      expiresAt,
      status: 'active',
      userId: user ? user._id : null,
    });

    sendTrialWelcomeEmail({
      name: trial.name,
      email: trial.email,
      trialKey: trial.trialKey,
      expiresAt: trial.expiresAt,
      platform: trial.platform,
    }).catch((err) => {
      console.error('[email] trial welcome failed:', err.message);
    });

    return res.status(201).json({
      trialId: trial.trialId,
      trialKey: trial.trialKey,
      expiresAt: trial.expiresAt.toISOString(),
      accountCreated,
    });
  } catch (err) {
    return next(err);
  }
});
