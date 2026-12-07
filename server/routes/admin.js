import { Router } from 'express';
import { Trial } from '../models/Trial.js';
import { Order } from '../models/Order.js';
import { DownloadLog } from '../models/DownloadLog.js';
import { requireAdmin } from '../middleware/auth.js';

export const adminRouter = Router();

adminRouter.use(requireAdmin);

adminRouter.get('/trials', async (_req, res, next) => {
  try {
    const trials = await Trial.find().sort({ startedAt: -1 }).lean(false);
    return res.json(trials.map((t) => t.toAdminRecord()));
  } catch (err) {
    return next(err);
  }
});

adminRouter.get('/orders', async (_req, res, next) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).lean(false);
    return res.json(orders.map((o) => o.toAdminRecord()));
  } catch (err) {
    return next(err);
  }
});

adminRouter.patch('/trials/:id', async (req, res, next) => {
  try {
    const status = String(req.body?.status ?? '');
    if (!['active', 'expired', 'converted'].includes(status)) {
      return res.status(400).json({ message: 'Invalid trial status.' });
    }
    const trial = await Trial.findOneAndUpdate(
      { trialId: req.params.id },
      { $set: { status } },
      { new: true },
    );
    if (!trial) {
      return res.status(404).json({ message: 'Trial not found.' });
    }
    return res.json(trial.toAdminRecord());
  } catch (err) {
    return next(err);
  }
});

adminRouter.get('/stats', async (_req, res, next) => {
  try {
    const [totalTrials, totalOrders, paidOrders, totalDownloads] = await Promise.all([
      Trial.countDocuments(),
      Order.countDocuments(),
      Order.find({ status: 'paid' }).select('amount').lean(),
      DownloadLog.countDocuments(),
    ]);
    const revenue = paidOrders.reduce((sum, o) => sum + (o.amount || 0), 0);
    return res.json({
      totalTrials,
      totalOrders,
      paidOrders: paidOrders.length,
      revenue,
      totalDownloads,
    });
  } catch (err) {
    return next(err);
  }
});
