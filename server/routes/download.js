import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { Router } from 'express';
import { PLATFORMS } from '../config/platforms.js';
import { DownloadLog } from '../models/DownloadLog.js';
import { Trial } from '../models/Trial.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DOWNLOADS_DIR = path.resolve(__dirname, '..', 'downloads');

export const downloadRouter = Router();

downloadRouter.get('/:platform', async (req, res, next) => {
  try {
    const platformId = String(req.params.platform || '').toLowerCase();
    const info = PLATFORMS[platformId];
    if (!info) {
      return res.status(404).json({ message: 'Unknown platform download requested.' });
    }

    const candidatePath = path.join(DOWNLOADS_DIR, info.filename);
    const hasRealFile = fs.existsSync(candidatePath) && fs.statSync(candidatePath).isFile();

    await DownloadLog.create({
      platform: platformId,
      userId: req.user?.sub && req.user.role === 'customer' ? req.user.sub : null,
      email: req.user?.email || null,
      ip: req.ip || '',
      userAgent: req.get('user-agent') || '',
      servedRealFile: hasRealFile,
    });

    if (req.user?.email) {
      await Trial.updateOne({ email: req.user.email }, { $inc: { downloadCount: 1 } });
    }

    if (hasRealFile) {
      return res.download(candidatePath, info.filename);
    }

    const guide = [
      `Billora (${info.name}) - Installer Setup`,
      '======================================',
      '',
      `Platform: ${info.name}`,
      `Expected installer filename: ${info.filename}`,
      '',
      'No binary installer has been placed in server/downloads/ yet.',
      `To serve the real installer, copy ${info.filename} into server/downloads/.`,
      '',
      'Download request recorded by the Billora backend.',
    ].join('\n');

    res.setHeader('Content-Type', 'text/plain; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="billora-${platformId}-setup.txt"`);
    return res.send(guide);
  } catch (err) {
    return next(err);
  }
});
