import { asyncHandler } from '../utils/asyncHandler.js';
import {
  cancelCustomerOrder,
  getOrderForUser,
  listCustomerOrders,
  trackOrderLookup,
} from '../services/orderService.js';

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await listCustomerOrders(req.user._id);
  res.json({
    success: true,
    count: orders.length,
    data: orders,
  });
});

export const getOrderDetails = asyncHandler(async (req, res) => {
  const { orderNumber } = req.validatedParams;
  const order = await getOrderForUser(req.user, orderNumber);
  res.json({
    success: true,
    data: order,
  });
});

export const trackOrder = asyncHandler(async (req, res) => {
  const { orderNumber } = req.validatedParams;
  const { email } = req.validatedQuery;
  const tracking = await trackOrderLookup(orderNumber, {
    user: req.user || null,
    email,
  });
  res.json({
    success: true,
    data: tracking,
  });
});

export const cancelOrder = asyncHandler(async (req, res) => {
  const { orderNumber } = req.validatedParams;
  const order = await cancelCustomerOrder(req.user._id, orderNumber);
  res.json({
    success: true,
    message: `Order ${orderNumber} cancelled.`,
    data: order,
  });
});

