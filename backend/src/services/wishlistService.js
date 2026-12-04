import { Wishlist } from '../models/Wishlist.js';
import { Product } from '../models/Product.js';
import { ApiError } from '../middleware/errorMiddleware.js';

async function getOrCreateWishlist(userId) {
  let wishlist = await Wishlist.findOne({ user: userId });
  if (!wishlist) {
    wishlist = await Wishlist.create({ user: userId, products: [] });
  }
  return wishlist;
}

async function formatWishlist(wishlist) {
  await wishlist.populate({
    path: 'products',
    match: { isActive: true },
  });

  const validProducts = wishlist.products.filter(Boolean);
  if (validProducts.length !== wishlist.products.length) {
    wishlist.products = validProducts.map((p) => p._id);
    await wishlist.save();
  }

  return validProducts.map((doc) => doc.toObject({ virtuals: true }));
}

export async function getUserWishlist(userId) {
  const wishlist = await getOrCreateWishlist(userId);
  const products = await formatWishlist(wishlist);
  return { products };
}

export async function toggleWishlistProduct(userId, productId) {
  const exists = await Product.exists({ _id: productId, isActive: true });
  if (!exists) {
    throw new ApiError(404, 'Product not found.');
  }

  const wishlist = await getOrCreateWishlist(userId);
  const index = wishlist.products.findIndex((id) => String(id) === String(productId));

  let wishlisted = false;
  if (index >= 0) {
    wishlist.products.splice(index, 1);
    wishlisted = false;
  } else {
    wishlist.products.push(productId);
    wishlisted = true;
  }

  await wishlist.save();
  const products = await formatWishlist(wishlist);
  return { wishlisted, products };
}

export async function removeWishlistProduct(userId, productId) {
  const wishlist = await getOrCreateWishlist(userId);
  wishlist.products = wishlist.products.filter((id) => String(id) !== String(productId));
  await wishlist.save();
  const products = await formatWishlist(wishlist);
  return { products };
}

