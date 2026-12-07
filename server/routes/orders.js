import { Router } from 'express';
import bcrypt from 'bcryptjs';
import { Order } from '../models/Order.js';
import { Trial } from '../models/Trial.js';
import { User } from '../models/User.js';
import { calculateOrderTotals } from '../config/pricing.js';
import { env } from '../config/env.js';
import { validateOrderInput } from '../utils/validation.js';
import { generateInvoiceNumber, generateLicenceKey, generatePublicId } from '../utils/keys.js';
import { createGatewayOrder, verifyGatewayPayment, verifyWebhookSignature } from '../services/razorpay.js';
import { sendPurchaseReceiptEmail } from '../services/email.js';
import { setSessionCookie, signSessionToken } from '../middleware/auth.js';

export const ordersRouter = Router();

async function fulfillPaidOrder(order, { paymentId, signature = '' }) {
  if (order.status === 'paid' && order.licenceKey) {
    return order;
  }

  order.status = 'paid';
  order.paymentId = paymentId || order.paymentId;
  order.paymentSignature = signature || order.paymentSignature;
  order.paymentReference = paymentId || order.paymentReference;
  order.licenceKey = order.licenceKey || generateLicenceKey();
  order.invoiceNumber = order.invoiceNumber || generateInvoiceNumber();
  order.paidAt = order.paidAt || new Date();
  await order.save();

  await Trial.updateMany(
    { $or: [{ email: order.email }, { phone: order.phone }], status: { $ne: 'converted' } },
    { $set: { status: 'converted' } },
  );

  const userQuery = order.userId ? { _id: order.userId } : { email: order.email };
  const user = await User.findOne(userQuery);
  if (user) {
    user.licenceStatus = 'active';
    user.licenceKey = order.licenceKey;
    user.platform = order.platform;
    user.businessName = order.businessName || user.businessName;
    user.phone = order.phone || user.phone;
    user.state = order.state || user.state;
    if (order.gstin) user.gstin = order.gstin;
    await user.save();
  }

  sendPurchaseReceiptEmail({
    name: order.name,
    email: order.email,
    businessName: order.businessName,
    orderId: order.orderId,
    invoiceNumber: order.invoiceNumber,
    licenceKey: order.licenceKey,
    amount: order.amount,
    paymentReference: order.paymentReference,
    gstin: order.gstin,
  }).catch((err) => {
    console.error('[email] purchase receipt failed:', err.message);
  });

  return order;
}

ordersRouter.post('/', async (req, res, next) => {
  try {
    const parsed = validateOrderInput(req.body);
    if (parsed.error) {
      return res.status(400).json({ message: parsed.error });
    }
    const data = parsed.data;

    let user = await User.findOne({ email: data.email });
    if (user && data.password && (!req.user || req.user.email !== data.email)) {
      return res.status(409).json({
        message: 'An account with this email already exists. Log in first or leave the password field blank.',
      });
    }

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
        licenceStatus: 'none',
      });
      const token = signSessionToken({ sub: String(user._id), email: user.email, role: user.role, name: user.name });
      setSessionCookie(res, token);
    }

    // Server always calculates the price; ignore any amount sent by the browser.
    const totals = calculateOrderTotals();
    const orderId = generatePublicId('O');
    const paymentReference = generatePublicId('PAY');

    const gatewayOrder = await createGatewayOrder({
      orderId,
      amountInr: totals.amount,
      customer: data,
    });

    const order = await Order.create({
      orderId,
      name: data.name,
      email: data.email,
      phone: data.phone,
      businessName: data.businessName,
      state: data.state,
      gstin: data.gstin,
      platform: data.platform,
      amount: totals.amount,
      currency: totals.currency,
      gateway: gatewayOrder.gateway,
      gatewayOrderId: gatewayOrder.gatewayOrderId,
      paymentReference,
      status: 'pending',
      userId: user ? user._id : null,
    });

    return res.status(201).json({
      orderId: order.orderId,
      status: order.status,
      amount: order.amount,
      currency: order.currency,
      gateway: order.gateway,
      keyId: gatewayOrder.keyId,
      gatewayOrderId: order.gatewayOrderId,
      paymentReference: order.paymentReference,
      sandboxToken: gatewayOrder.sandboxToken,
    });
  } catch (err) {
    return next(err);
  }
});

ordersRouter.post('/verify', async (req, res, next) => {
  try {
    const { orderId, gatewayOrderId, paymentId, signature, sandboxToken, outcome } = req.body ?? {};
    if (!orderId) {
      return res.status(400).json({ message: 'Missing order ID.' });
    }

    const order = await Order.findOne({ orderId: String(orderId).trim() });
    if (!order) {
      return res.status(404).json({ message: 'Order not found.' });
    }

    if (order.status === 'paid' && order.licenceKey) {
      return res.json({
        orderId: order.orderId,
        status: 'paid',
        licenceKey: order.licenceKey,
        paymentReference: order.paymentReference,
        amount: order.amount,
        invoiceNumber: order.invoiceNumber,
      });
    }

    const verification = verifyGatewayPayment({
      order,
      gatewayOrderId,
      paymentId,
      signature,
      sandboxToken,
    });

    if (!verification.verified) {
      return res.status(400).json({ message: 'Payment verification failed. Please try again.' });
    }

    if (order.gateway === 'sandbox' && outcome === 'failed') {
      order.status = 'failed';
      await order.save();
      return res.status(402).json({
        orderId: order.orderId,
        status: 'failed',
        paymentReference: order.paymentReference,
        message: 'Test payment was cancelled. No charge was made.',
      });
    }

    await fulfillPaidOrder(order, {
      paymentId: verification.paymentId,
      signature: signature || '',
    });

    return res.json({
      orderId: order.orderId,
      status: 'paid',
      licenceKey: order.licenceKey,
      paymentReference: order.paymentReference,
      amount: order.amount,
      invoiceNumber: order.invoiceNumber,
    });
  } catch (err) {
    return next(err);
  }
});

export async function razorpayWebhookHandler(req, res, next) {
  try {
    const signature = req.headers['x-razorpay-signature'];
    const rawBody = Buffer.isBuffer(req.body) ? req.body : Buffer.from(JSON.stringify(req.body ?? {}));

    if (!verifyWebhookSignature(rawBody, signature)) {
      return res.status(400).json({ message: 'Invalid webhook signature.' });
    }

    const event = JSON.parse(rawBody.toString('utf8'));
    const paymentEntity = event?.payload?.payment?.entity;
    const orderEntity = event?.payload?.order?.entity;
    const gatewayOrderId = paymentEntity?.order_id || orderEntity?.id;

    if (!gatewayOrderId) {
      return res.json({ received: true });
    }

    const order = await Order.findOne({ gatewayOrderId });
    if (!order) {
      return res.json({ received: true });
    }

    if (event.event === 'payment.captured' || event.event === 'order.paid') {
      await fulfillPaidOrder(order, {
        paymentId: paymentEntity?.id || order.paymentId,
        signature: String(signature),
      });
    } else if (event.event === 'payment.failed' && order.status === 'pending') {
      order.status = 'failed';
      await order.save();
    }

    return res.json({ received: true });
  } catch (err) {
    return next(err);
  }
}
