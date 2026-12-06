import test from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import { sanitizeValue } from '../src/middleware/securityMiddleware.js';
import { calculateDemoShippingFee } from '../src/services/pricingService.js';
import { verifyRazorpaySignature } from '../src/services/paymentService.js';
import { validateMongoUri } from '../src/config/db.js';
import { isOriginAllowed } from '../src/app.js';

test('sanitizeValue strips MongoDB $ operators, dotted keys, and prototype pollution keys', () => {
  const malicious = {
    email: { $ne: '' },
    'profile.role': 'admin',
    nested: { $gt: 0, safe: 'ok' },
    __proto__: { polluted: true },
    constructor: { evil: true },
    items: [{ $where: '1==1', qty: 2 }],
  };

  const sanitized = sanitizeValue(malicious);

  assert.deepEqual(sanitized.email, {});
  assert.equal(sanitized['profile.role'], undefined);
  assert.deepEqual(sanitized.nested, { safe: 'ok' });
  assert.equal(Object.prototype.hasOwnProperty.call(sanitized, 'constructor'), false);
  assert.deepEqual(sanitized.items, [{ qty: 2 }]);
});

test('calculateDemoShippingFee applies free shipping threshold accurately', () => {
  assert.equal(calculateDemoShippingFee(0), 0);
  assert.equal(calculateDemoShippingFee(599), 99);
  assert.equal(calculateDemoShippingFee(1498), 99);
  assert.equal(calculateDemoShippingFee(1499), 0);
  assert.equal(calculateDemoShippingFee(3999), 0);
});

test('verifyRazorpaySignature validates HMAC-SHA256 signatures in constant time', () => {
  const prevSecret = process.env.RAZORPAY_KEY_SECRET;
  process.env.RAZORPAY_KEY_SECRET = 'test_secret_key_for_hmac_unit_check';

  try {
    const orderId = 'order_Test123';
    const paymentId = 'pay_Test456';
    const validSig = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(`${orderId}|${paymentId}`)
      .digest('hex');

    assert.equal(
      verifyRazorpaySignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: validSig,
      }),
      true
    );

    assert.equal(
      verifyRazorpaySignature({
        razorpayOrderId: orderId,
        razorpayPaymentId: paymentId,
        razorpaySignature: '0'.repeat(validSig.length),
      }),
      false
    );
  } finally {
    process.env.RAZORPAY_KEY_SECRET = prevSecret;
  }
});

test('validateMongoUri rejects local/invalid URIs in production and accepts valid Atlas SRV URIs', () => {
  assert.throws(
    () => validateMongoUri('', 'production'),
    /MONGO_URI environment variable is required/
  );
  assert.throws(
    () => validateMongoUri('mongodb://127.0.0.1:27017/pocketprint', 'production'),
    /Local MongoDB URI is not allowed when NODE_ENV=production/
  );
  assert.throws(
    () => validateMongoUri('mongodb+srv://user:<db_password>@cluster.mongodb.net/pocketprint', 'production'),
    /placeholder password/
  );
  assert.throws(
    () => validateMongoUri('http://invalid-scheme', 'production'),
    /Invalid MONGO_URI scheme/
  );

  assert.doesNotThrow(() =>
    validateMongoUri(
      'mongodb+srv://appuser:encodedPass%21@pocketprintcluster.abcde.mongodb.net/pocketprint?retryWrites=true&w=majority',
      'production'
    )
  );
});

test('isOriginAllowed matches exact origins and explicit Vercel wildcard patterns safely', () => {
  const allowed = [
    'https://pocket-print.vercel.app',
    'https://pocket-print*-vaishnavis-projects-210ce89c.vercel.app',
  ];
  assert.equal(isOriginAllowed('https://pocket-print.vercel.app', allowed), true);
  assert.equal(
    isOriginAllowed('https://pocket-print-gbfvwynmi-vaishnavis-projects-210ce89c.vercel.app', allowed),
    true
  );
  assert.equal(isOriginAllowed('https://evil-site.com', allowed), false);
});

