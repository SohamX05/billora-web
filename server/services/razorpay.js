import crypto from 'node:crypto';
import Razorpay from 'razorpay';
import { env, requireJwtSecret } from '../config/env.js';

let razorpayClient = null;

export function isRazorpayConfigured() {
  return Boolean(env.razorpayKeyId && env.razorpayKeySecret);
}

function getRazorpayClient() {
  if (!isRazorpayConfigured()) return null;
  if (!razorpayClient) {
    razorpayClient = new Razorpay({
      key_id: env.razorpayKeyId,
      key_secret: env.razorpayKeySecret,
    });
  }
  return razorpayClient;
}

function createSandboxToken({ orderId, gatewayOrderId, amountInr }) {
  return crypto
    .createHmac('sha256', requireJwtSecret())
    .update(`${orderId}|${gatewayOrderId}|${amountInr}`)
    .digest('hex');
}

function safeHexEqual(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  try {
    return crypto.timingSafeEqual(Buffer.from(a, 'hex'), Buffer.from(b, 'hex'));
  } catch {
    return false;
  }
}

export async function createGatewayOrder({ orderId, amountInr, customer }) {
  const client = getRazorpayClient();
  if (client) {
    const rzpOrder = await client.orders.create({
      amount: amountInr * 100,
      currency: 'INR',
      receipt: orderId,
      notes: {
        email: customer.email,
        businessName: customer.businessName,
      },
    });
    return {
      gateway: 'razorpay',
      gatewayOrderId: rzpOrder.id,
      keyId: env.razorpayKeyId,
      amountPaise: rzpOrder.amount,
      currency: rzpOrder.currency,
      sandboxToken: undefined,
    };
  }

  if (!env.allowSandboxPayments) {
    throw new Error('Payment gateway keys are not configured on the server.');
  }

  const gatewayOrderId = `order_sandbox_${crypto.randomBytes(6).toString('hex')}`;
  const sandboxToken = createSandboxToken({ orderId, gatewayOrderId, amountInr });
  return {
    gateway: 'sandbox',
    gatewayOrderId,
    keyId: null,
    amountPaise: amountInr * 100,
    currency: 'INR',
    sandboxToken,
  };
}

export function verifyGatewayPayment({ order, gatewayOrderId, paymentId, signature, sandboxToken }) {
  if (order.gateway === 'razorpay') {
    if (!env.razorpayKeySecret || !gatewayOrderId || !paymentId || !signature) {
      return { verified: false };
    }
    if (gatewayOrderId !== order.gatewayOrderId) {
      return { verified: false };
    }
    const expected = crypto
      .createHmac('sha256', env.razorpayKeySecret)
      .update(`${order.gatewayOrderId}|${paymentId}`)
      .digest('hex');
    return {
      verified: safeHexEqual(expected, String(signature)),
      paymentId,
    };
  }

  if (!env.allowSandboxPayments) {
    return { verified: false };
  }

  const expectedSandbox = createSandboxToken({
    orderId: order.orderId,
    gatewayOrderId: order.gatewayOrderId,
    amountInr: order.amount,
  });
  const ok = safeHexEqual(expectedSandbox, String(sandboxToken || ''));
  return {
    verified: ok,
    paymentId: paymentId || `pay_sandbox_${crypto.randomBytes(6).toString('hex')}`,
  };
}

export function verifyWebhookSignature(rawBody, signatureHeader) {
  if (!env.razorpayWebhookSecret || !signatureHeader) return false;
  const expected = crypto
    .createHmac('sha256', env.razorpayWebhookSecret)
    .update(rawBody)
    .digest('hex');
  return safeHexEqual(expected, String(signatureHeader));
}
