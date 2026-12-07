import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import mongoose from 'mongoose';
import { env } from './config/env.js';
import { connectDatabase } from './config/db.js';
import { attachUser } from './middleware/auth.js';
import { errorHandler, notFoundHandler } from './middleware/errorHandler.js';
import { trialsRouter } from './routes/trials.js';
import { ordersRouter, razorpayWebhookHandler } from './routes/orders.js';
import { authRouter } from './routes/auth.js';
import { adminRouter } from './routes/admin.js';
import { downloadRouter } from './routes/download.js';
import { isRazorpayConfigured } from './services/razorpay.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

export function createApp({ serveClientDist = env.isProd && !env.isVercel } = {}) {
  const app = express();

  app.set('trust proxy', 1);
  app.use(
    helmet({
      contentSecurityPolicy: false, // Razorpay checkout script & inline theme snippet in index.html
    }),
  );

  app.use(
    cors({
      origin(origin, callback) {
        if (!origin || env.clientOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error('Origin not allowed by CORS'));
      },
      credentials: true,
    }),
  );

  // Razorpay webhooks require raw body before express.json() parses it.
  app.post(
    '/api/orders/webhook',
    express.raw({ type: 'application/json' }),
    async (req, res, next) => {
      try {
        await connectDatabase();
        return razorpayWebhookHandler(req, res, next);
      } catch (err) {
        return next(err);
      }
    },
  );

  app.use(express.json({ limit: '256kb' }));
  app.use(cookieParser());

  const apiLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: env.nodeEnv === 'test' ? 1000 : 120,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many requests. Please wait a few minutes and try again.' },
  });

  const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: env.nodeEnv === 'test' ? 500 : 30,
    standardHeaders: true,
    legacyHeaders: false,
    message: { message: 'Too many login attempts. Try again in a few minutes.' },
  });

  app.use('/api', apiLimiter);
  app.use('/api/auth', authLimiter);

  app.get('/api/health', (_req, res) => {
    res.json({
      ok: true,
      service: 'billora-server',
      razorpayConfigured: isRazorpayConfigured(),
      dbConfigured: Boolean(env.mongodbUri),
      dbConnected: mongoose.connection.readyState === 1,
    });
  });

  // Ensure MongoDB is connected on cold-start serverless invocations before hitting routes.
  app.use('/api', async (_req, _res, next) => {
    try {
      await connectDatabase();
      return next();
    } catch (err) {
      return next(err);
    }
  });

  app.use(attachUser);

  app.use('/api/trials', trialsRouter);
  app.use('/api/orders', ordersRouter);
  app.use('/api/auth', authRouter);
  app.use('/api/admin', adminRouter);
  app.use('/api/download', downloadRouter);

  app.use('/api', notFoundHandler);

  const clientDist = path.resolve(__dirname, '..', 'client', 'dist');
  if (serveClientDist && fs.existsSync(clientDist)) {
    app.use(express.static(clientDist));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(clientDist, 'index.html'));
    });
  } else {
    app.use(notFoundHandler);
  }

  app.use(errorHandler);
  return app;
}
