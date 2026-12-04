import test, { after, before } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import mongoose from 'mongoose';
import { connectDatabase } from '../src/config/db.js';
import { createApp } from '../src/app.js';
import {
  Cart,
  ContactMessage,
  Coupon,
  Order,
  Product,
  Review,
  User,
  Wishlist,
} from '../src/models/index.js';
import { signAuthToken } from '../src/utils/jwt.js';

let server;
let baseUrl;
let customerToken;
let customerUserId;
let adminUserId;
let adminToken;
let testOrderNumber;
let testProductId;
let originalStock;

const uniqueSuffix = Date.now();
const customerEmail = `test_cust_${uniqueSuffix}@example.com`;
const adminEmail = `test_admin_${uniqueSuffix}@example.com`;

before(async () => {
  await connectDatabase();
  const app = createApp();
  await new Promise((resolve) => {
    server = app.listen(0, '127.0.0.1', () => {
      baseUrl = `http://127.0.0.1:${server.address().port}`;
      resolve();
    });
  });

  const adminUser = await User.create({
    name: 'Test Admin',
    email: adminEmail,
    password: 'AdminPassword123!',
    role: 'admin',
  });
  adminUserId = adminUser._id;
  adminToken = signAuthToken(adminUser);

  const product = await Product.findOne({ slug: 'pocketprint-one-portable-thermal' });
  assert.ok(product, 'Demo catalog must be seeded (run npm run seed)');
  testProductId = product._id;
  originalStock = product.stock;
});

after(async () => {
  if (testProductId && originalStock !== undefined) {
    await Product.findByIdAndUpdate(testProductId, { $set: { stock: originalStock } });
  }
  await Coupon.findOneAndUpdate({ code: 'DEMO10' }, { $set: { usedCount: 0 } });
  if (customerUserId) {
    await Review.deleteMany({ user: customerUserId });
    await Order.deleteMany({ user: customerUserId });
    await Cart.deleteMany({ user: customerUserId });
    await Wishlist.deleteMany({ user: customerUserId });
    await User.deleteOne({ _id: customerUserId });
  }
  if (adminUserId) {
    await User.deleteOne({ _id: adminUserId });
  }
  await ContactMessage.deleteMany({ email: customerEmail });

  if (server) {
    await new Promise((resolve) => server.close(resolve));
  }
  await mongoose.connection.close();
});

test('Health, categories, and products endpoints return expected payloads', async () => {
  const healthRes = await fetch(`${baseUrl}/api/health`);
  assert.equal(healthRes.status, 200);
  const healthBody = await healthRes.json();
  assert.equal(healthBody.status, 'ok');
  assert.equal(healthBody.database, 'connected');

  const catRes = await fetch(`${baseUrl}/api/categories`);
  assert.equal(catRes.status, 200);
  const catBody = await catRes.json();
  assert.ok(catBody.data.length >= 5);

  const prodRes = await fetch(`${baseUrl}/api/products?sort=price-asc`);
  assert.equal(prodRes.status, 200);
  const prodBody = await prodRes.json();
  assert.ok(prodBody.data.length >= 1);
});

test('Registration blocks role escalation and enforces JWT + RBAC', async () => {
  const regRes = await fetch(`${baseUrl}/api/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test Customer',
      email: customerEmail,
      password: 'Password123!',
      role: 'admin',
    }),
  });
  assert.equal(regRes.status, 201);
  const regBody = await regRes.json();
  assert.equal(regBody.data.user.role, 'customer');
  assert.equal('password' in regBody.data.user, false);

  customerUserId = regBody.data.user.id;
  customerToken = regBody.data.token;

  const custAdminRes = await fetch(`${baseUrl}/api/admin/analytics`, {
    headers: { Authorization: `Bearer ${customerToken}` },
  });
  assert.equal(custAdminRes.status, 403);

  const adminRes = await fetch(`${baseUrl}/api/admin/analytics`, {
    headers: { Authorization: `Bearer ${adminToken}` },
  });
  assert.equal(adminRes.status, 200);
});

test('Cart server pricing, DEMO10 coupon, and Razorpay signature verification flow', async () => {
  const headers = {
    'Content-Type': 'application/json',
    Authorization: `Bearer ${customerToken}`,
  };

  const addRes = await fetch(`${baseUrl}/api/cart/items`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ productId: String(testProductId), quantity: 1 }),
  });
  assert.equal(addRes.status, 201);

  const couponRes = await fetch(`${baseUrl}/api/cart/coupon`, {
    method: 'POST',
    headers,
    body: JSON.stringify({ code: 'DEMO10' }),
  });
  assert.equal(couponRes.status, 200);
  const couponBody = await couponRes.json();
  assert.ok(couponBody.data.discountAmount > 0);

  const prevSecret = process.env.RAZORPAY_KEY_SECRET;
  process.env.RAZORPAY_KEY_SECRET = 'integration_test_razorpay_secret_789';

  try {
    testOrderNumber = `PP-IT-${uniqueSuffix.toString().slice(-6)}`;
    const rzpOrderId = `order_it_${uniqueSuffix}`;
    const rzpPayId = `pay_it_${uniqueSuffix}`;

    const product = await Product.findById(testProductId);
    await Order.create({
      orderNumber: testOrderNumber,
      user: customerUserId,
      items: [
        {
          product: testProductId,
          name: product.name,
          slug: product.slug,
          image: product.image,
          unitPrice: product.price,
          quantity: 1,
          selectedSwatch: 'Charcoal',
          lineTotal: product.price,
        },
      ],
      shippingAddress: {
        fullName: 'Test Customer',
        phone: '9876543210',
        line1: '10 MG Road',
        city: 'Bengaluru',
        state: 'Karnataka',
        postalCode: '560001',
      },
      subtotal: product.price,
      discountAmount: 400,
      shippingFee: 0,
      totalAmount: product.price - 400,
      couponCode: 'DEMO10',
      paymentStatus: 'pending',
      razorpayOrderId: rzpOrderId,
      orderStatus: 'placed',
      statusHistory: [{ status: 'placed', note: 'Pending integration test' }],
    });

    const validSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${rzpOrderId}|${rzpPayId}`)
      .digest('hex');

    const verifyRes = await fetch(`${baseUrl}/api/payments/verify`, {
      method: 'POST',
      headers,
      body: JSON.stringify({
        orderNumber: testOrderNumber,
        razorpayOrderId: rzpOrderId,
        razorpayPaymentId: rzpPayId,
        razorpaySignature: validSig,
      }),
    });
    assert.equal(verifyRes.status, 200);
    const verifyBody = await verifyRes.json();
    assert.equal(verifyBody.data.order.paymentStatus, 'paid');
    assert.equal(verifyBody.data.order.orderStatus, 'confirmed');
    assert.equal('razorpaySignature' in verifyBody.data.order, false);
  } finally {
    process.env.RAZORPAY_KEY_SECRET = prevSecret;
  }
});

test('Reviews and Contact inquiry endpoints validate and persist', async () => {
  const reviewRes = await fetch(`${baseUrl}/api/reviews/product/${testProductId}`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${customerToken}`,
    },
    body: JSON.stringify({
      rating: 5,
      title: 'Great test unit',
      comment: 'Clean monochrome prints for daily notes.',
    }),
  });
  assert.equal(reviewRes.status, 201);
  const reviewBody = await reviewRes.json();
  assert.equal(reviewBody.data.isVerifiedPurchase, true);

  const contactRes = await fetch(`${baseUrl}/api/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      name: 'Test Customer',
      email: customerEmail,
      subject: 'Integration test inquiry',
      message: 'Testing the contact inquiry endpoint persistence.',
    }),
  });
  assert.equal(contactRes.status, 201);
});

