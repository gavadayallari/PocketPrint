import { Coupon } from '../models/Coupon.js';
import { ApiError } from '../middleware/errorMiddleware.js';

/**
 * DEMO SHIPPING CONFIGURATION
 * Clearly marked placeholder shipping thresholds for development & testing.
 * Replace with verified PocketPrint logistics rates prior to production launch.
 */
export const DEMO_FREE_SHIPPING_THRESHOLD = 1499;
export const DEMO_FLAT_SHIPPING_FEE = 99;
export const DEMO_SHIPPING_POLICY_NOTE =
  'Demo shipping calculation (free above ₹1,499, else ₹99) — replace with verified carrier rates before launch.';

export function calculateDemoShippingFee(subtotalAfterDiscount) {
  if (subtotalAfterDiscount <= 0) return 0;
  return subtotalAfterDiscount >= DEMO_FREE_SHIPPING_THRESHOLD ? 0 : DEMO_FLAT_SHIPPING_FEE;
}

export async function validateAndComputeCoupon(code, subtotal) {
  if (!code) {
    return { coupon: null, discountAmount: 0, couponError: null };
  }

  const normalizedCode = code.trim().toUpperCase();
  const coupon = await Coupon.findOne({ code: normalizedCode });

  if (!coupon || !coupon.isActive) {
    return {
      coupon: null,
      discountAmount: 0,
      couponError: `Coupon "${normalizedCode}" is invalid or inactive.`,
    };
  }

  if (coupon.expiresAt && coupon.expiresAt <= new Date()) {
    return {
      coupon: null,
      discountAmount: 0,
      couponError: `Coupon "${normalizedCode}" has expired.`,
    };
  }

  if (coupon.usageLimit !== null && coupon.usedCount >= coupon.usageLimit) {
    return {
      coupon: null,
      discountAmount: 0,
      couponError: `Coupon "${normalizedCode}" has reached its usage limit.`,
    };
  }

  if (subtotal < coupon.minOrderAmount) {
    return {
      coupon: null,
      discountAmount: 0,
      couponError: `Minimum order of ₹${coupon.minOrderAmount} required for coupon "${normalizedCode}".`,
    };
  }

  let discountAmount = 0;
  if (coupon.discountType === 'percentage') {
    discountAmount = Math.round((subtotal * coupon.discountValue) / 100);
    if (coupon.maxDiscountAmount !== null && discountAmount > coupon.maxDiscountAmount) {
      discountAmount = coupon.maxDiscountAmount;
    }
  } else {
    discountAmount = coupon.discountValue;
  }

  discountAmount = Math.max(0, Math.min(discountAmount, subtotal));

  return {
    coupon: {
      code: coupon.code,
      description: coupon.description,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      minOrderAmount: coupon.minOrderAmount,
      maxDiscountAmount: coupon.maxDiscountAmount,
    },
    discountAmount,
    couponError: null,
  };
}

export async function buildAuthoritativeCartPricing(cartDoc) {
  const populatedItems = [];
  const stockWarnings = [];
  let subtotal = 0;

  for (const item of cartDoc.items) {
    const product = item.product;
    if (!product || !product.isActive) {
      stockWarnings.push('An unavailable item was skipped from your bag calculation.');
      continue;
    }

    const availableStock = Math.max(0, product.stock ?? 0);
    if (availableStock === 0) {
      stockWarnings.push(`${product.name} is currently out of stock.`);
    } else if (item.quantity > availableStock) {
      stockWarnings.push(`Only ${availableStock} unit(s) available for ${product.name}.`);
    }

    const effectiveQty = availableStock > 0 ? Math.min(item.quantity, availableStock) : 0;
    const lineTotal = product.price * item.quantity;
    subtotal += lineTotal;

    populatedItems.push({
      id: String(item._id),
      productId: String(product._id),
      slug: product.slug,
      name: product.name,
      subtitle: product.subtitle || '',
      image: product.image,
      unitPrice: product.price,
      compareAtPrice: product.compareAtPrice ?? undefined,
      quantity: item.quantity,
      selectedSwatch: item.selectedSwatch || '',
      lineTotal,
      stock: availableStock,
      inStock: availableStock > 0 && item.quantity <= availableStock,
      canFulfill: effectiveQty === item.quantity && effectiveQty > 0,
      isDemo: Boolean(product.isDemo),
    });
  }

  let appliedCoupon = null;
  let discountAmount = 0;
  let couponMessage = null;

  if (cartDoc.couponCode && subtotal > 0) {
    const couponCheck = await validateAndComputeCoupon(cartDoc.couponCode, subtotal);
    if (couponCheck.couponError) {
      couponMessage = couponCheck.couponError;
      cartDoc.couponCode = null;
      await cartDoc.save();
    } else {
      appliedCoupon = couponCheck.coupon;
      discountAmount = couponCheck.discountAmount;
    }
  } else if (cartDoc.couponCode && subtotal === 0) {
    cartDoc.couponCode = null;
    await cartDoc.save();
  }

  const netSubtotal = Math.max(0, subtotal - discountAmount);
  const shippingFee = calculateDemoShippingFee(netSubtotal);
  const totalAmount = netSubtotal + shippingFee;
  const amountForFreeShipping = Math.max(0, DEMO_FREE_SHIPPING_THRESHOLD - netSubtotal);

  return {
    items: populatedItems,
    itemCount: populatedItems.reduce((sum, item) => sum + item.quantity, 0),
    subtotal,
    discountAmount,
    shippingFee,
    totalAmount,
    freeShippingThreshold: DEMO_FREE_SHIPPING_THRESHOLD,
    amountForFreeShipping,
    shippingPolicyNote: DEMO_SHIPPING_POLICY_NOTE,
    appliedCoupon,
    couponMessage,
    stockWarnings,
    hasStockIssues: populatedItems.some((item) => !item.canFulfill),
  };
}

export async function assertValidCouponForCart(code, subtotal) {
  const result = await validateAndComputeCoupon(code, subtotal);
  if (result.couponError) {
    throw new ApiError(400, result.couponError);
  }
  return result;
}

