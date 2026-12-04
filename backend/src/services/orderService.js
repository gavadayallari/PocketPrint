import crypto from 'crypto';
import { Cart } from '../models/Cart.js';
import { Coupon } from '../models/Coupon.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../middleware/errorMiddleware.js';
import { buildAuthoritativeCartPricing } from './pricingService.js';
import {
  createRazorpayGatewayOrder,
  isRazorpayConfigured,
  verifyRazorpaySignature,
} from './paymentService.js';

function generateOrderNumber() {
  const datePart = new Date().toISOString().slice(0, 10).replace(/-/g, '');
  const randomPart = crypto.randomBytes(3).toString('hex').toUpperCase();
  return `PP-${datePart}-${randomPart}`;
}

function resolveShippingAddress(user, payload) {
  if (payload.addressId) {
    const saved = user.addresses.id(payload.addressId);
    if (!saved) {
      throw new ApiError(404, 'Selected shipping address was not found.');
    }
    return {
      fullName: saved.fullName,
      phone: saved.phone,
      line1: saved.line1,
      line2: saved.line2 || '',
      city: saved.city,
      state: saved.state,
      postalCode: saved.postalCode,
      country: saved.country || 'India',
    };
  }

  return {
    ...payload.shippingAddress,
    line2: payload.shippingAddress.line2 || '',
    country: payload.shippingAddress.country || 'India',
  };
}

function sanitizeOrderDoc(orderDoc) {
  const obj = typeof orderDoc.toObject === 'function' ? orderDoc.toObject() : { ...orderDoc };
  delete obj.razorpaySignature;
  return obj;
}

export async function initiateRazorpayCheckout(user, payload) {
  if (!isRazorpayConfigured()) {
    throw new ApiError(
      503,
      'Razorpay payment gateway is not configured on the server. Add RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET to backend/.env.'
    );
  }

  const shippingAddress = resolveShippingAddress(user, payload);

  const cart = await Cart.findOne({ user: user._id }).populate('items.product');
  if (!cart || cart.items.length === 0) {
    throw new ApiError(400, 'Your shopping bag is empty.');
  }

  const pricing = await buildAuthoritativeCartPricing(cart);
  if (pricing.items.length === 0) {
    throw new ApiError(400, 'No active products found in your shopping bag.');
  }

  if (pricing.hasStockIssues) {
    throw new ApiError(
      400,
      pricing.stockWarnings[0] || 'One or more items in your bag are unavailable in the requested quantity.'
    );
  }

  const orderNumber = generateOrderNumber();

  const gatewayOrder = await createRazorpayGatewayOrder({
    amountInRupees: pricing.totalAmount,
    receipt: orderNumber,
    notes: {
      orderNumber,
      userId: String(user._id),
    },
  });

  const orderItems = pricing.items.map((item) => ({
    product: item.productId,
    name: item.name,
    slug: item.slug,
    image: item.image,
    unitPrice: item.unitPrice,
    quantity: item.quantity,
    selectedSwatch: item.selectedSwatch,
    lineTotal: item.lineTotal,
  }));

  const order = await Order.create({
    orderNumber,
    user: user._id,
    items: orderItems,
    shippingAddress,
    subtotal: pricing.subtotal,
    discountAmount: pricing.discountAmount,
    shippingFee: pricing.shippingFee,
    totalAmount: pricing.totalAmount,
    couponCode: pricing.appliedCoupon?.code || null,
    paymentProvider: 'razorpay',
    paymentStatus: 'pending',
    razorpayOrderId: gatewayOrder.razorpayOrderId,
    orderStatus: 'placed',
    statusHistory: [
      {
        status: 'placed',
        note: 'Order initiated. Awaiting Razorpay payment verification.',
        updatedAt: new Date(),
      },
    ],
  });

  return {
    orderNumber: order.orderNumber,
    razorpayOrderId: gatewayOrder.razorpayOrderId,
    amount: gatewayOrder.amount,
    currency: gatewayOrder.currency,
    keyId: gatewayOrder.keyId,
    totalAmount: order.totalAmount,
    customer: {
      name: user.name,
      email: user.email,
      phone: shippingAddress.phone,
    },
  };
}

export async function verifyAndConfirmOrderPayment(
  userId,
  { orderNumber, razorpayOrderId, razorpayPaymentId, razorpaySignature }
) {
  const order = await Order.findOne({
    orderNumber: orderNumber.toUpperCase(),
    user: userId,
  });

  if (!order) {
    throw new ApiError(404, `Order ${orderNumber} not found.`);
  }

  if (order.paymentStatus === 'paid') {
    if (order.razorpayPaymentId === razorpayPaymentId) {
      return sanitizeOrderDoc(order);
    }
    throw new ApiError(400, 'This order has already been paid.');
  }

  if (order.razorpayOrderId !== razorpayOrderId) {
    throw new ApiError(400, 'Razorpay order ID mismatch.');
  }

  const isSignatureValid = verifyRazorpaySignature({
    razorpayOrderId,
    razorpayPaymentId,
    razorpaySignature,
  });

  if (!isSignatureValid) {
    order.paymentStatus = 'failed';
    order.statusHistory.push({
      status: order.orderStatus,
      note: 'Razorpay signature verification failed.',
      updatedAt: new Date(),
    });
    await order.save();
    throw new ApiError(400, 'Payment signature verification failed.');
  }

  // Atomically reserve inventory; roll back if any item fails stock check
  const decremented = [];
  try {
    for (const item of order.items) {
      const updatedProduct = await Product.findOneAndUpdate(
        { _id: item.product, stock: { $gte: item.quantity }, isActive: true },
        { $inc: { stock: -item.quantity } },
        { new: true }
      );
      if (!updatedProduct) {
        throw new ApiError(
          409,
          `Insufficient stock for ${item.name} while confirming payment.`
        );
      }
      decremented.push({ productId: item.product, quantity: item.quantity });
    }
  } catch (err) {
    for (const rollback of decremented) {
      await Product.findByIdAndUpdate(rollback.productId, {
        $inc: { stock: rollback.quantity },
      });
    }
    throw err;
  }

  if (order.couponCode) {
    await Coupon.findOneAndUpdate(
      { code: order.couponCode },
      { $inc: { usedCount: 1 } }
    );
  }

  order.paymentStatus = 'paid';
  order.orderStatus = 'confirmed';
  order.razorpayPaymentId = razorpayPaymentId;
  order.razorpaySignature = razorpaySignature;
  order.statusHistory.push({
    status: 'confirmed',
    note: `Payment verified via Razorpay (${razorpayPaymentId}).`,
    updatedAt: new Date(),
  });
  await order.save();

  // Clear customer's cart after verified order confirmation
  await Cart.findOneAndUpdate(
    { user: userId },
    { $set: { items: [], couponCode: null } }
  );

  return sanitizeOrderDoc(order);
}

export async function markOrderPaymentFailed(userId, { orderNumber, reason }) {
  const order = await Order.findOne({
    orderNumber: orderNumber.toUpperCase(),
    user: userId,
  });

  if (!order) {
    throw new ApiError(404, `Order ${orderNumber} not found.`);
  }

  if (order.paymentStatus === 'paid') {
    return sanitizeOrderDoc(order);
  }

  order.paymentStatus = 'failed';
  order.statusHistory.push({
    status: order.orderStatus,
    note: reason || 'Payment failed or cancelled by user.',
    updatedAt: new Date(),
  });
  await order.save();

  return sanitizeOrderDoc(order);
}

export async function listCustomerOrders(userId) {
  const orders = await Order.find({ user: userId })
    .sort({ createdAt: -1 })
    .lean();
  return orders.map(sanitizeOrderDoc);
}

export async function getOrderForUser(user, orderNumber) {
  const order = await Order.findOne({ orderNumber: orderNumber.toUpperCase() }).lean();
  if (!order) {
    throw new ApiError(404, `Order ${orderNumber} not found.`);
  }

  const isOwner = String(order.user) === String(user._id);
  if (!isOwner && user.role !== 'admin') {
    throw new ApiError(403, 'You do not have permission to view this order.');
  }

  return sanitizeOrderDoc(order);
}

export async function trackOrderLookup(orderNumber, { user, email }) {
  const order = await Order.findOne({ orderNumber: orderNumber.toUpperCase() })
    .populate('user', 'email')
    .lean();

  if (!order) {
    throw new ApiError(404, `Order ${orderNumber} not found.`);
  }

  const isAuthenticatedOwner =
    user && (user.role === 'admin' || String(order.user?._id) === String(user._id));

  if (!isAuthenticatedOwner) {
    if (!email || order.user?.email?.toLowerCase() !== email.toLowerCase()) {
      throw new ApiError(
        403,
        'Provide the email address associated with this order to view tracking details.'
      );
    }
  }

  return {
    orderNumber: order.orderNumber,
    orderStatus: order.orderStatus,
    paymentStatus: order.paymentStatus,
    trackingCode: order.trackingCode,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    totalAmount: order.totalAmount,
    destination: {
      city: order.shippingAddress?.city,
      state: order.shippingAddress?.state,
      country: order.shippingAddress?.country || 'India',
    },
    items: order.items.map((item) => ({
      name: item.name,
      slug: item.slug,
      image: item.image,
      quantity: item.quantity,
      selectedSwatch: item.selectedSwatch,
      lineTotal: item.lineTotal,
    })),
    statusHistory: order.statusHistory,
  };
}

export async function cancelCustomerOrder(userId, orderNumber) {
  const order = await Order.findOne({
    orderNumber: orderNumber.toUpperCase(),
    user: userId,
  });

  if (!order) {
    throw new ApiError(404, `Order ${orderNumber} not found.`);
  }

  if (!['placed', 'confirmed'].includes(order.orderStatus)) {
    throw new ApiError(
      400,
      `Order cannot be cancelled once it is ${order.orderStatus}.`
    );
  }

  if (order.paymentStatus === 'paid') {
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: { stock: item.quantity },
      });
    }
    order.paymentStatus = 'refunded';
  }

  order.orderStatus = 'cancelled';
  order.statusHistory.push({
    status: 'cancelled',
    note:
      order.paymentStatus === 'refunded'
        ? 'Order cancelled by customer. Inventory restored and refund flagged.'
        : 'Order cancelled by customer.',
    updatedAt: new Date(),
  });

  await order.save();
  return sanitizeOrderDoc(order);
}

