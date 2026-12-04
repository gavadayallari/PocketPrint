import { User } from '../models/User.js';
import { ApiError } from '../middleware/errorMiddleware.js';
import { signAuthToken } from '../utils/jwt.js';

export function sanitizeUser(user) {
  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    phone: user.phone || '',
    role: user.role,
    addresses: user.addresses || [],
    isActive: user.isActive,
    lastLoginAt: user.lastLoginAt,
    createdAt: user.createdAt,
  };
}

export async function registerCustomer({ name, email, password, phone }) {
  const existing = await User.exists({ email });
  if (existing) {
    throw new ApiError(409, 'An account with this email address already exists.');
  }

  // Always force role to 'customer' on public registration
  const user = await User.create({
    name,
    email,
    password,
    phone: phone || '',
    role: 'customer',
  });

  const token = signAuthToken(user);
  return {
    user: sanitizeUser(user),
    token,
  };
}

export async function authenticateUser({ email, password }) {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  if (!user.isActive) {
    throw new ApiError(403, 'This account is currently disabled.');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email or password.');
  }

  user.lastLoginAt = new Date();
  await user.save({ validateModifiedOnly: true });

  const token = signAuthToken(user);
  return {
    user: sanitizeUser(user),
    token,
  };
}

export async function updateUserProfile(userId, { name, phone }) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  user.name = name;
  user.phone = phone || '';
  await user.save();

  return sanitizeUser(user);
}

export async function updateUserPassword(userId, { currentPassword, newPassword }) {
  const user = await User.findById(userId).select('+password');
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const matches = await user.comparePassword(currentPassword);
  if (!matches) {
    throw new ApiError(400, 'Current password is incorrect.');
  }

  user.password = newPassword;
  await user.save();
}

export async function addUserAddress(userId, addressData) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const shouldBeDefault = addressData.isDefault || user.addresses.length === 0;
  if (shouldBeDefault) {
    user.addresses.forEach((addr) => {
      addr.isDefault = false;
    });
  }

  user.addresses.push({ ...addressData, isDefault: shouldBeDefault });
  await user.save();

  return sanitizeUser(user);
}

export async function updateUserAddress(userId, addressId, addressData) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const address = user.addresses.id(addressId);
  if (!address) {
    throw new ApiError(404, 'Saved address not found.');
  }

  if (addressData.isDefault) {
    user.addresses.forEach((addr) => {
      addr.isDefault = false;
    });
  }

  Object.assign(address, addressData);

  // Ensure at least one address remains default if addresses exist
  if (!user.addresses.some((addr) => addr.isDefault) && user.addresses.length > 0) {
    user.addresses[0].isDefault = true;
  }

  await user.save();
  return sanitizeUser(user);
}

export async function deleteUserAddress(userId, addressId) {
  const user = await User.findById(userId);
  if (!user) {
    throw new ApiError(404, 'User not found.');
  }

  const address = user.addresses.id(addressId);
  if (!address) {
    throw new ApiError(404, 'Saved address not found.');
  }

  const wasDefault = address.isDefault;
  address.deleteOne();

  if (wasDefault && user.addresses.length > 0) {
    user.addresses[0].isDefault = true;
  }

  await user.save();
  return sanitizeUser(user);
}

