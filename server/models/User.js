import mongoose from 'mongoose';
import { VALID_PLATFORM_IDS } from '../config/platforms.js';

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, trim: true, default: '' },
    businessName: { type: String, trim: true, default: '' },
    state: { type: String, trim: true, default: '' },
    gstin: { type: String, uppercase: true, trim: true, default: undefined },
    platform: { type: String, enum: [...VALID_PLATFORM_IDS, ''], default: 'windows' },
    role: { type: String, required: true, enum: ['customer', 'admin'], default: 'customer' },
    passwordHash: { type: String, required: true },
    licenceStatus: { type: String, enum: ['none', 'trial', 'active', 'expired'], default: 'none' },
    licenceKey: { type: String, default: null },
    trialKey: { type: String, default: null },
    trialExpiresAt: { type: Date, default: null },
    resetTokenHash: { type: String, default: null },
    resetTokenExpiresAt: { type: Date, default: null },
  },
  { timestamps: true },
);

userSchema.methods.effectiveLicence = function effectiveLicence() {
  if (this.licenceStatus === 'active' || this.licenceKey) return 'active';
  if (this.licenceStatus === 'trial' && this.trialExpiresAt && this.trialExpiresAt.getTime() > Date.now()) {
    return 'trial';
  }
  return 'expired';
};

userSchema.methods.toSafeProfile = function toSafeProfile() {
  return {
    id: String(this._id),
    name: this.name,
    email: this.email,
    phone: this.phone,
    businessName: this.businessName,
    state: this.state,
    gstin: this.gstin,
    platform: this.platform || 'windows',
    role: this.role,
    licence: this.effectiveLicence(),
    licenceStatus: this.licenceStatus,
    licenceKey: this.licenceKey,
    trialKey: this.trialKey,
    trialExpiresAt: this.trialExpiresAt ? this.trialExpiresAt.toISOString() : null,
  };
};

export const User = mongoose.model('User', userSchema);
