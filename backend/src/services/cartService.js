import { Cart } from '../models/Cart.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../middleware/errorMiddleware.js';
import {
  assertValidCouponForCart,
  buildAuthoritativeCartPricing,
} from './pricingService.js';

async function getOrCreateCart(userId) {
  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [], couponCode: null });
  }
  return cart;
}

async function getPopulatedCartSummary(userId) {
  const cart = await getOrCreateCart(userId);
  await cart.populate('items.product');

  // Prune items whose products no longer exist in DB
  const beforeLen = cart.items.length;
  cart.items = cart.items.filter((item) => Boolean(item.product));
  if (cart.items.length !== beforeLen) {
    await cart.save();
  }

  return buildAuthoritativeCartPricing(cart);
}

export async function getUserCart(userId) {
  return getPopulatedCartSummary(userId);
}

export async function addItemToCart(userId, { productId, quantity, selectedSwatch }) {
  const product = await Product.findOne({ _id: productId, isActive: true });
  if (!product) {
    throw new ApiError(404, 'Product not found or unavailable.');
  }

  if (product.stock <= 0) {
    throw new ApiError(400, `${product.name} is currently out of stock.`);
  }

  const cart = await getOrCreateCart(userId);
  const swatch = selectedSwatch || '';

  const existingItem = cart.items.find(
    (item) => String(item.product) === String(product._id) && (item.selectedSwatch || '') === swatch
  );

  const nextQty = existingItem ? existingItem.quantity + quantity : quantity;
  if (nextQty > product.stock) {
    throw new ApiError(400, `Only ${product.stock} unit(s) available for ${product.name}.`);
  }
  if (nextQty > 20) {
    throw new ApiError(400, 'Maximum 20 units per item allowed.');
  }

  if (existingItem) {
    existingItem.quantity = nextQty;
  } else {
    cart.items.push({
      product: product._id,
      quantity,
      selectedSwatch: swatch,
    });
  }

  await cart.save();
  return getPopulatedCartSummary(userId);
}

export async function updateCartItemQuantity(userId, itemId, quantity) {
  const cart = await getOrCreateCart(userId);
  const item = cart.items.id(itemId);
  if (!item) {
    throw new ApiError(404, 'Cart item not found.');
  }

  if (quantity === 0) {
    item.deleteOne();
    await cart.save();
    return getPopulatedCartSummary(userId);
  }

  const product = await Product.findById(item.product);
  if (!product || !product.isActive) {
    item.deleteOne();
    await cart.save();
    throw new ApiError(404, 'Product is no longer available.');
  }

  if (quantity > product.stock) {
    throw new ApiError(400, `Only ${product.stock} unit(s) available for ${product.name}.`);
  }

  item.quantity = quantity;
  await cart.save();
  return getPopulatedCartSummary(userId);
}

export async function removeCartItem(userId, itemId) {
  const cart = await getOrCreateCart(userId);
  const item = cart.items.id(itemId);
  if (!item) {
    throw new ApiError(404, 'Cart item not found.');
  }

  item.deleteOne();
  await cart.save();
  return getPopulatedCartSummary(userId);
}

export async function clearUserCart(userId) {
  const cart = await getOrCreateCart(userId);
  cart.items = [];
  cart.couponCode = null;
  await cart.save();
  return getPopulatedCartSummary(userId);
}

export async function applyCouponToCart(userId, code) {
  const summary = await getPopulatedCartSummary(userId);
  if (summary.items.length === 0) {
    throw new ApiError(400, 'Add items to your bag before applying a coupon.');
  }

  await assertValidCouponForCart(code, summary.subtotal);

  const cart = await getOrCreateCart(userId);
  cart.couponCode = code.trim().toUpperCase();
  await cart.save();

  return getPopulatedCartSummary(userId);
}

export async function removeCouponFromCart(userId) {
  const cart = await getOrCreateCart(userId);
  cart.couponCode = null;
  await cart.save();
  return getPopulatedCartSummary(userId);
}

export async function syncGuestItemsToCart(userId, guestItems) {
  if (!guestItems || guestItems.length === 0) {
    return getPopulatedCartSummary(userId);
  }

  const cart = await getOrCreateCart(userId);

  for (const guestItem of guestItems) {
    const product = await Product.findOne({ _id: guestItem.productId, isActive: true });
    if (!product || product.stock <= 0) continue;

    const swatch = guestItem.selectedSwatch || '';
    const existing = cart.items.find(
      (item) =>
        String(item.product) === String(product._id) && (item.selectedSwatch || '') === swatch
    );

    const desiredQty = existing
      ? Math.min(20, existing.quantity + guestItem.quantity)
      : Math.min(20, guestItem.quantity);
    const cappedQty = Math.min(desiredQty, product.stock);

    if (cappedQty <= 0) continue;

    if (existing) {
      existing.quantity = cappedQty;
    } else {
      cart.items.push({
        product: product._id,
        quantity: cappedQty,
        selectedSwatch: swatch,
      });
    }
  }

  await cart.save();
  return getPopulatedCartSummary(userId);
}

