import mongoose from 'mongoose';
import { VALID_PLATFORM_IDS } from '../config/platforms.js';

const downloadLogSchema = new mongoose.Schema(
  {
    platform: { type: String, required: true, enum: VALID_PLATFORM_IDS, index: true },
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    email: { type: String, lowercase: true, trim: true, default: null },
    ip: { type: String, default: '' },
    userAgent: { type: String, default: '' },
    servedRealFile: { type: Boolean, default: false },
  },
  { timestamps: true },
);

export const DownloadLog = mongoose.model('DownloadLog', downloadLogSchema);
