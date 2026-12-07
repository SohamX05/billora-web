import nodemailer from 'nodemailer';
import { env } from '../config/env.js';

let transporter = null;
const sentPreviews = [];

function getTransporter() {
  if (transporter) return transporter;
  if (env.smtp.host && env.smtp.user && env.smtp.pass) {
    transporter = nodemailer.createTransport({
      host: env.smtp.host,
      port: env.smtp.port,
      secure: env.smtp.secure,
      auth: { user: env.smtp.user, pass: env.smtp.pass },
    });
  } else {
    transporter = nodemailer.createTransport({ jsonTransport: true });
  }
  return transporter;
}

export async function sendMail({ to, subject, text, html }) {
  const tx = getTransporter();
  const isSmtp = Boolean(env.smtp.host && env.smtp.user && env.smtp.pass);
  const info = await tx.sendMail({
    from: env.smtp.from,
    to,
    subject,
    text,
    html,
  });

  if (!isSmtp) {
    sentPreviews.push({ to, subject, text, at: new Date().toISOString() });
    if (sentPreviews.length > 50) sentPreviews.shift();
    if (env.nodeEnv !== 'test') {
      console.log(`[email:dev-preview] To: ${to} | Subject: ${subject}`);
    }
  }
  return { deliveredVia: isSmtp ? 'smtp' : 'preview', messageId: info.messageId };
}

export function getRecentEmailPreviews() {
  return [...sentPreviews];
}

export async function sendTrialWelcomeEmail({ name, email, trialKey, expiresAt, platform }) {
  const formattedExpiry = new Date(expiresAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const subject = `Your Billora 7-day trial key: ${trialKey}`;
  const text = [
    `Hi ${name},`,
    '',
    'Welcome to Billora! Your 7-day free trial is ready.',
    `Trial key: ${trialKey}`,
    `Platform: ${platform}`,
    `Valid until: ${formattedExpiry}`,
    '',
    'Download Billora and enter this key when prompted.',
    '',
    'Regards,',
    'Billora Team',
  ].join('\n');

  return sendMail({ to: email, subject, text });
}

export async function sendPurchaseReceiptEmail({ name, email, businessName, orderId, invoiceNumber, licenceKey, amount, paymentReference, gstin }) {
  const subject = `Billora Licence & Receipt (${invoiceNumber || orderId})`;
  const text = [
    `Hi ${name},`,
    '',
    `Thank you for purchasing Billora for ${businessName}.`,
    `Order ID: ${orderId}`,
    `Invoice No: ${invoiceNumber || orderId}`,
    `Amount Paid: Rs. ${amount.toLocaleString('en-IN')} (inclusive of GST)`,
    gstin ? `Customer GSTIN: ${gstin}` : null,
    `Payment Reference: ${paymentReference}`,
    `Licence Key: ${licenceKey}`,
    '',
    'Keep this email safe for your records.',
    '',
    'Regards,',
    'Billora Team',
  ]
    .filter(Boolean)
    .join('\n');

  return sendMail({ to: email, subject, text });
}

export async function sendPasswordResetEmail({ name, email, resetUrl, token }) {
  const subject = 'Reset your Billora password';
  const text = [
    `Hi ${name},`,
    '',
    'We received a request to reset your Billora account password.',
    `Reset link: ${resetUrl}`,
    `Reset token: ${token}`,
    '',
    'This link expires in 1 hour. If you did not request this, you can safely ignore this email.',
  ].join('\n');

  return sendMail({ to: email, subject, text });
}
