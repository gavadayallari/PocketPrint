import { asyncHandler } from '../utils/asyncHandler.js';
import {
  getUserWishlist,
  removeWishlistProduct,
  toggleWishlistProduct,
} from '../services/wishlistService.js';

export const getWishlist = asyncHandler(async (req, res) => {
  const data = await getUserWishlist(req.user._id);
  res.json({ success: true, data });
});

export const toggleWishlist = asyncHandler(async (req, res) => {
  const { productId } = req.validatedBody;
  const data = await toggleWishlistProduct(req.user._id, productId);
  res.json({
    success: true,
    message: data.wishlisted ? 'Saved to wishlist.' : 'Removed from wishlist.',
    data,
  });
});

export const deleteWishlistItem = asyncHandler(async (req, res) => {
  const { productId } = req.validatedParams;
  const data = await removeWishlistProduct(req.user._id, productId);
  res.json({
    success: true,
    message: 'Removed from wishlist.',
    data,
  });
});

