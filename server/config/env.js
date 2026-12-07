import 'dotenv/config';

const nodeEnv = process.env.NODE_ENV || 'development';
const isVercel = Boolean(process.env.VERCEL);
const jwtSecret = process.env.JWT_SECRET || (nodeEnv === 'production' || isVercel ? '' : 'billora-dev-jwt-secret-change-in-production');

const vercelOrigins = [
  process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : '',
  process.env.VERCEL_BRANCH_URL ? `https://${process.env.VERCEL_BRANCH_URL}` : '',
  process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : '',
].filter(Boolean);

const configuredOrigins = (process.env.CLIENT_ORIGIN || 'http://localhost:5173,http://127.0.0.1:5173')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

export const env = {
  nodeEnv,
  isProd: nodeEnv === 'production',
  isVercel,
  port: Number(process.env.PORT || 5000),
  mongodbUri: (process.env.MONGODB_URI || (isVercel || nodeEnv === 'production' ? '' : 'mongodb://127.0.0.1:27017/billora')).trim(),
  mongoFallbackInMemory: !isVercel && nodeEnv !== 'production' && process.env.MONGODB_FALLBACK_IN_MEMORY !== 'false',
  clientOrigins: [...new Set([...vercelOrigins, ...configuredOrigins])],
  jwtSecret,
  cookieName: 'billora_session',
  adminEmail: (process.env.ADMIN_EMAIL || 'admin@billora.in').trim().toLowerCase(),
  adminName: (process.env.ADMIN_NAME || 'Billora Admin').trim(),
  adminPasswordHash: (process.env.ADMIN_PASSWORD_HASH || '').trim(),
  razorpayKeyId: (process.env.RAZORPAY_KEY_ID || '').trim(),
  razorpayKeySecret: (process.env.RAZORPAY_KEY_SECRET || '').trim(),
  razorpayWebhookSecret: (process.env.RAZORPAY_WEBHOOK_SECRET || '').trim(),
  allowSandboxPayments: process.env.ALLOW_SANDBOX_PAYMENTS === 'true' || nodeEnv !== 'production',
  smtp: {
    host: (process.env.SMTP_HOST || '').trim(),
    port: Number(process.env.SMTP_PORT || 587),
    secure: process.env.SMTP_SECURE === 'true',
    user: (process.env.SMTP_USER || '').trim(),
    pass: (process.env.SMTP_PASS || '').trim(),
    from: (process.env.SMTP_FROM || 'Billora <noreply@billora.in>').trim(),
  },
};

export function requireJwtSecret() {
  if (!env.jwtSecret) {
    throw new Error('JWT_SECRET is not configured in environment variables.');
  }
  return env.jwtSecret;
}
