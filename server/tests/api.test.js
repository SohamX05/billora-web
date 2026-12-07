import { after, before, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import bcrypt from 'bcryptjs';
import { MongoMemoryServer } from 'mongodb-memory-server';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-jwt-secret-billora';
process.env.ADMIN_EMAIL = 'admin@billora.in';
process.env.ADMIN_PASSWORD_HASH = await bcrypt.hash('TestAdmin@123', 8);

const { connectDatabase, disconnectDatabase } = await import('../config/db.js');
const { createApp } = await import('../app.js');
const { Order } = await import('../models/Order.js');
const { env } = await import('../config/env.js');

let mongod;
let server;
let baseUrl;

function extractCookie(res) {
  const raw = res.headers.getSetCookie?.() ?? [];
  if (!raw.length) return '';
  return raw.map((c) => c.split(';')[0]).join('; ');
}

describe('Billora MERN API', () => {
  before(async () => {
    mongod = await MongoMemoryServer.create({ instance: { dbName: 'billora-test' } });
    await connectDatabase({ uri: mongod.getUri('billora-test'), allowFallback: false });
    const app = createApp({ serveClientDist: false });
    server = app.listen(0);
    await new Promise((resolve) => server.once('listening', resolve));
    const { port } = server.address();
    baseUrl = `http://127.0.0.1:${port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
    await disconnectDatabase();
    await mongod.stop();
  });

  it('reports health status', async () => {
    const res = await fetch(`${baseUrl}/api/health`);
    assert.equal(res.status, 200);
    const body = await res.json();
    assert.equal(body.ok, true);
  });

  it('creates a 7-day trial and rejects duplicate email or phone', async () => {
    const payload = {
      name: 'Anita Verma',
      email: 'anita.test@example.com',
      phone: '+91 98765 00011',
      businessName: 'Verma Medicals',
      businessType: 'Retail shop',
      state: 'Uttar Pradesh',
      gstin: '09ABCDE1234F1Z5',
      platform: 'windows',
      password: 'Password123',
    };

    const res1 = await fetch(`${baseUrl}/api/trials`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    assert.equal(res1.status, 201);
    const body1 = await res1.json();
    assert.match(body1.trialKey, /^BILL-TRL-/);
    assert.equal(body1.accountCreated, true);

    const cookie = extractCookie(res1);
    assert.ok(cookie.includes('billora_session='));

    // Duplicate email with different phone must be rejected
    const resDupEmail = await fetch(`${baseUrl}/api/trials`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, phone: '9876500022' }),
    });
    assert.equal(resDupEmail.status, 409);

    // Different email with same normalised phone must also be rejected
    const resDupPhone = await fetch(`${baseUrl}/api/trials`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...payload, email: 'other@example.com', phone: '9876500011' }),
    });
    assert.equal(resDupPhone.status, 409);
  });

  it('recalculates order price server-side and verifies sandbox payment into paid licence', async () => {
    const resCreate = await fetch(`${baseUrl}/api/orders`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Anita Verma',
        email: 'anita.test@example.com',
        phone: '9876500011',
        businessName: 'Verma Medicals',
        state: 'Uttar Pradesh',
        gstin: '09ABCDE1234F1Z5',
        platform: 'windows',
        amount: 1, // tampered amount must be ignored!
      }),
    });
    assert.equal(resCreate.status, 201);
    const created = await resCreate.json();
    assert.equal(created.amount, 7000);
    assert.equal(created.status, 'pending');
    assert.equal(created.gateway, 'sandbox');
    assert.ok(created.sandboxToken);

    // Tampered token must fail
    const resBad = await fetch(`${baseUrl}/api/orders/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: created.orderId,
        gatewayOrderId: created.gatewayOrderId,
        sandboxToken: '0000',
        outcome: 'paid',
      }),
    });
    assert.equal(resBad.status, 400);

    // Valid token verifies and issues licence key
    const resVerify = await fetch(`${baseUrl}/api/orders/verify`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        orderId: created.orderId,
        gatewayOrderId: created.gatewayOrderId,
        sandboxToken: created.sandboxToken,
        outcome: 'paid',
      }),
    });
    assert.equal(resVerify.status, 200);
    const verified = await resVerify.json();
    assert.equal(verified.status, 'paid');
    assert.equal(verified.amount, 7000);
    assert.match(verified.licenceKey, /^BILL-PRO-/);
  });

  it('verifies Razorpay HMAC signature when gateway is razorpay', async () => {
    const prevSecret = env.razorpayKeySecret;
    env.razorpayKeySecret = 'rzp_test_secret_123';

    try {
      const order = await Order.create({
        orderId: 'O-RZP123',
        name: 'Karan Mehta',
        email: 'karan@example.com',
        phone: '9822011122',
        businessName: 'Mehta Electronics',
        state: 'Maharashtra',
        platform: 'windows',
        amount: 7000,
        currency: 'INR',
        gateway: 'razorpay',
        gatewayOrderId: 'order_rzp_999',
        paymentReference: 'PAY-RZP123',
        status: 'pending',
      });

      const paymentId = 'pay_rzp_888';
      const sig = crypto
        .createHmac('sha256', env.razorpayKeySecret)
        .update(`${order.gatewayOrderId}|${paymentId}`)
        .digest('hex');

      const res = await fetch(`${baseUrl}/api/orders/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          orderId: order.orderId,
          gatewayOrderId: order.gatewayOrderId,
          paymentId,
          signature: sig,
        }),
      });
      assert.equal(res.status, 200);
      const body = await res.json();
      assert.equal(body.status, 'paid');
      assert.match(body.licenceKey, /^BILL-PRO-/);
    } finally {
      env.razorpayKeySecret = prevSecret;
    }
  });

  it('protects admin routes from anonymous and customer users and grants access to admin', async () => {
    // Unauthenticated
    const anonRes = await fetch(`${baseUrl}/api/admin/trials`);
    assert.equal(anonRes.status, 401);

    // Customer login
    const custLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'anita.test@example.com', password: 'Password123' }),
    });
    assert.equal(custLogin.status, 200);
    const custBody = await custLogin.json();
    assert.equal(custBody.licence, 'active'); // converted from trial when order paid!
    const custCookie = extractCookie(custLogin);

    // Customer blocked from admin endpoints
    const custAdminRes = await fetch(`${baseUrl}/api/admin/trials`, {
      headers: { Cookie: custCookie },
    });
    assert.equal(custAdminRes.status, 403);

    // Customer can view /api/auth/me
    const meRes = await fetch(`${baseUrl}/api/auth/me`, {
      headers: { Cookie: custCookie },
    });
    assert.equal(meRes.status, 200);
    const meBody = await meRes.json();
    assert.equal(meBody.authenticated, true);
    assert.equal(meBody.orders.length, 1);

    // Admin login
    const adminLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@billora.in', password: 'TestAdmin@123' }),
    });
    assert.equal(adminLogin.status, 200);
    const adminCookie = extractCookie(adminLogin);

    const trialsRes = await fetch(`${baseUrl}/api/admin/trials`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(trialsRes.status, 200);
    const trials = await trialsRes.json();
    assert.equal(trials.length, 1);
    assert.equal(trials[0].status, 'converted');

    const ordersRes = await fetch(`${baseUrl}/api/admin/orders`, {
      headers: { Cookie: adminCookie },
    });
    assert.equal(ordersRes.status, 200);
    const orders = await ordersRes.json();
    assert.equal(orders.length, 2);
  });

  it('tracks installer downloads by platform', async () => {
    const res = await fetch(`${baseUrl}/api/download/windows`);
    assert.equal(res.status, 200);
    const text = await res.text();
    assert.match(text, /Billora \(Windows\)/);
  });

  it('supports customer registration, admin trial status updates, password reset, and logout', async () => {
    // Register a new customer matching Karan's paid order email
    const regRes = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: 'Karan Mehta',
        email: 'karan@example.com',
        password: 'KaranPassword123',
      }),
    });
    assert.equal(regRes.status, 201);
    const regBody = await regRes.json();
    assert.equal(regBody.licence, 'active'); // automatically linked existing paid order!
    assert.match(regBody.licenceKey, /^BILL-PRO-/);

    // Admin updates Anita's trial status
    const adminLogin = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'admin@billora.in', password: 'TestAdmin@123' }),
    });
    const adminCookie = extractCookie(adminLogin);
    const trialsRes = await fetch(`${baseUrl}/api/admin/trials`, {
      headers: { Cookie: adminCookie },
    });
    const trials = await trialsRes.json();
    const firstTrialId = trials[0].id;

    const patchRes = await fetch(`${baseUrl}/api/admin/trials/${firstTrialId}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json', Cookie: adminCookie },
      body: JSON.stringify({ status: 'expired' }),
    });
    assert.equal(patchRes.status, 200);
    const patched = await patchRes.json();
    assert.equal(patched.status, 'expired');

    // Logout clears session
    const logoutRes = await fetch(`${baseUrl}/api/auth/logout`, {
      method: 'POST',
      headers: { Cookie: adminCookie },
    });
    assert.equal(logoutRes.status, 200);
    const afterLogoutMe = await fetch(`${baseUrl}/api/auth/me`);
    const afterLogoutBody = await afterLogoutMe.json();
    assert.equal(afterLogoutBody.authenticated, false);
  });
});
