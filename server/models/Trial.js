import mongoose from 'mongoose';
import { VALID_PLATFORM_IDS } from '../config/platforms.js';

const trialSchema = new mongoose.Schema(
  {
    trialId: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    phone: { type: String, required: true, unique: true, trim: true },
    businessName: { type: String, required: true, trim: true },
    businessType: { type: String, required: true, trim: true },
    state: { type: String, required: true, trim: true },
    gstin: { type: String, uppercase: true, trim: true, default: undefined },
    platform: { type: String, required: true, enum: VALID_PLATFORM_IDS },
    trialKey: { type: String, required: true, unique: true },
    startedAt: { type: Date, required: true, default: Date.now },
    expiresAt: { type: Date, required: true },
    status: { type: String, required: true, enum: ['active', 'expired', 'converted'], default: 'active' },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    downloadCount: { type: Number, default: 0 },
  },
  { timestamps: true },
);

trialSchema.methods.effectiveStatus = function effectiveStatus() {
  if (this.status === 'converted') return 'converted';
  if (this.expiresAt && this.expiresAt.getTime() <= Date.now()) return 'expired';
  return this.status;
};

trialSchema.methods.toAdminRecord = function toAdminRecord() {
  return {
    id: this.trialId,
    name: this.name,
    email: this.email,
    phone: this.phone,
    businessName: this.businessName,
    businessType: this.businessType,
    state: this.state,
    platform: this.platform,
    startedAt: this.startedAt.toISOString(),
    expiresAt: this.expiresAt.toISOString(),
    trialKey: this.trialKey,
    status: this.effectiveStatus(),
  };
};

export const Trial = mongoose.model('Trial', trialSchema);
