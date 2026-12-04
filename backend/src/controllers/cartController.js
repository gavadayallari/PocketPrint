import { asyncHandler } from '../utils/asyncHandler.js';
import {
  addItemToCart,
  applyCouponToCart,
  clearUserCart,
  getUserCart,
  removeCartItem,
  removeCouponFromCart,
  syncGuestItemsToCart,
  updateCartItemQuantity,
} from '../services/cartService.js';

export const getCart = asyncHandler(async (req, res) => {
  const cart = await getUserCart(req.user._id);
  res.json({ success: true, data: cart });
});

export const addCartItem = asyncHandler(async (req, res) => {
  const cart = await addItemToCart(req.user._id, req.validatedBody);
  res.status(201).json({
    success: true,
    message: 'Item added to bag.',
    data: cart,
  });
});

export const updateCartItem = asyncHandler(async (req, res) => {
  const { itemId } = req.validatedParams;
  const { quantity } = req.validatedBody;
  const cart = await updateCartItemQuantity(req.user._id, itemId, quantity);
  res.json({
    success: true,
    message: 'Bag updated.',
    data: cart,
  });
});

export const deleteCartItem = asyncHandler(async (req, res) => {
  const { itemId } = req.validatedParams;
  const cart = await removeCartItem(req.user._id, itemId);
  res.json({
    success: true,
    message: 'Item removed from bag.',
    data: cart,
  });
});

export const clearCart = asyncHandler(async (req, res) => {
  const cart = await clearUserCart(req.user._id);
  res.json({
    success: true,
    message: 'Bag cleared.',
    data: cart,
  });
});

export const applyCoupon = asyncHandler(async (req, res) => {
  const { code } = req.validatedBody;
  const cart = await applyCouponToCart(req.user._id, code);
  res.json({
    success: true,
    message: `Coupon ${code} applied.`,
    data: cart,
  });
});

export const removeCoupon = asyncHandler(async (req, res) => {
  const cart = await removeCouponFromCart(req.user._id);
  res.json({
    success: true,
    message: 'Coupon removed.',
    data: cart,
  });
});

export const syncCart = asyncHandler(async (req, res) => {
  const { items } = req.validatedBody;
  const cart = await syncGuestItemsToCart(req.user._id, items);
  res.json({
    success: true,
    data: cart,
  });
});

