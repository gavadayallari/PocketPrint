import { Category } from '../models/Category.js';
import { Coupon } from '../models/Coupon.js';
import { Order } from '../models/Order.js';
import { Product } from '../models/Product.js';
import { User } from '../models/User.js';
import { ApiError } from '../middleware/errorMiddleware.js';

export async function getDashboardAnalytics() {
  const [
    revenueAgg,
    totalOrders,
    totalCustomers,
    totalProducts,
    lowStockProducts,
    recentOrders,
    statusAgg,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { paymentStatus: 'paid' } },
      { $group: { _id: null, totalRevenue: { $sum: '$totalAmount' }, paidOrders: { $sum: 1 } } },
    ]),
    Order.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Product.countDocuments(),
    Product.find({ stock: { $lte: 5 }, isActive: true })
      .sort({ stock: 1 })
      .limit(8)
      .select('name slug stock price categoryLabel')
      .lean(),
    Order.find()
      .sort({ createdAt: -1 })
      .limit(6)
      .populate('user', 'name email')
      .select('orderNumber totalAmount orderStatus paymentStatus createdAt user')
      .lean(),
    Order.aggregate([
      { $group: { _id: '$orderStatus', count: { $sum: 1 } } },
    ]),
  ]);

  const totalRevenue = revenueAgg[0]?.totalRevenue ?? 0;
  const paidOrders = revenueAgg[0]?.paidOrders ?? 0;
  const statusBreakdown = statusAgg.reduce((acc, row) => {
    acc[row._id] = row.count;
    return acc;
  }, {});

  return {
    metrics: {
      totalRevenue,
      paidOrders,
      totalOrders,
      totalCustomers,
      totalProducts,
    },
    statusBreakdown,
    lowStockProducts,
    recentOrders,
  };
}

export async function listAdminProducts() {
  return Product.find().sort({ createdAt: -1 }).lean({ virtuals: true });
}

export async function createAdminProduct(data) {
  const category = await Category.findById(data.categoryId);
  if (!category) {
    throw new ApiError(404, 'Selected category not found.');
  }

  const slugExists = await Product.exists({ slug: data.slug });
  if (slugExists) {
    throw new ApiError(409, `A product with slug "${data.slug}" already exists.`);
  }

  const { categoryId, ...rest } = data;
  const product = await Product.create({
    ...rest,
    category: category._id,
    categorySlug: category.slug,
    categoryLabel: category.name,
    gallery: rest.gallery.length > 0 ? rest.gallery : [rest.image],
  });

  return product.toObject({ virtuals: true });
}

export async function updateAdminProduct(productId, data) {
  const product = await Product.findById(productId);
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }

  const category = await Category.findById(data.categoryId);
  if (!category) {
    throw new ApiError(404, 'Selected category not found.');
  }

  const slugConflict = await Product.exists({
    slug: data.slug,
    _id: { $ne: productId },
  });
  if (slugConflict) {
    throw new ApiError(409, `Another product already uses slug "${data.slug}".`);
  }

  const { categoryId, ...rest } = data;
  Object.assign(product, {
    ...rest,
    category: category._id,
    categorySlug: category.slug,
    categoryLabel: category.name,
    gallery: rest.gallery.length > 0 ? rest.gallery : [rest.image],
  });

  await product.save();
  return product.toObject({ virtuals: true });
}

export async function updateAdminProductStock(productId, stock) {
  const product = await Product.findByIdAndUpdate(
    productId,
    { $set: { stock } },
    { new: true, runValidators: true }
  );
  if (!product) {
    throw new ApiError(404, 'Product not found.');
  }
  return product.toObject({ virtuals: true });
}

export async function deleteAdminProduct(productId) {
  const deleted = await Product.findByIdAndDelete(productId);
  if (!deleted) {
    throw new ApiError(404, 'Product not found.');
  }
  return { id: String(deleted._id), slug: deleted.slug };
}

export async function listAdminCategories() {
  const [categories, counts] = await Promise.all([
    Category.find().sort({ displayOrder: 1, name: 1 }).lean(),
    Product.aggregate([{ $group: { _id: '$category', productCount: { $sum: 1 } } }]),
  ]);

  const countMap = new Map(counts.map((c) => [String(c._id), c.productCount]));
  return categories.map((cat) => ({
    ...cat,
    productCount: countMap.get(String(cat._id)) ?? 0,
  }));
}

export async function createAdminCategory(data) {
  const exists = await Category.exists({ slug: data.slug });
  if (exists) {
    throw new ApiError(409, `Category slug "${data.slug}" already exists.`);
  }
  const category = await Category.create(data);
  return category.toObject();
}

export async function updateAdminCategory(categoryId, data) {
  const category = await Category.findById(categoryId);
  if (!category) {
    throw new ApiError(404, 'Category not found.');
  }

  const slugConflict = await Category.exists({ slug: data.slug, _id: { $ne: categoryId } });
  if (slugConflict) {
    throw new ApiError(409, `Another category already uses slug "${data.slug}".`);
  }

  Object.assign(category, data);
  await category.save();

  // Keep denormalized product category labels/slugs synchronized
  await Product.updateMany(
    { category: category._id },
    { $set: { categorySlug: category.slug, categoryLabel: category.name } }
  );

  return category.toObject();
}

export async function deleteAdminCategory(categoryId) {
  const linkedProducts = await Product.countDocuments({ category: categoryId });
  if (linkedProducts > 0) {
    throw new ApiError(
      409,
      `Cannot delete category while ${linkedProducts} product(s) still belong to it.`
    );
  }

  const deleted = await Category.findByIdAndDelete(categoryId);
  if (!deleted) {
    throw new ApiError(404, 'Category not found.');
  }
  return { id: String(deleted._id), slug: deleted.slug };
}

export async function listAdminOrders(query) {
  const filter = {};
  if (query.status) filter.orderStatus = query.status;
  if (query.paymentStatus) filter.paymentStatus = query.paymentStatus;
  if (query.q) {
    filter.orderNumber = new RegExp(query.q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
  }

  const orders = await Order.find(filter)
    .sort({ createdAt: -1 })
    .populate('user', 'name email phone')
    .lean();

  return orders;
}

export async function updateAdminOrderStatus(orderId, { orderStatus, trackingCode, note }) {
  const order = await Order.findById(orderId).populate('user', 'name email phone');
  if (!order) {
    throw new ApiError(404, 'Order not found.');
  }

  order.orderStatus = orderStatus;
  if (trackingCode !== undefined) {
    order.trackingCode = trackingCode || null;
  }

  order.statusHistory.push({
    status: orderStatus,
    note: note || `Order status updated to ${orderStatus} by admin.`,
    updatedAt: new Date(),
  });

  await order.save();
  const obj = order.toObject();
  delete obj.razorpaySignature;
  return obj;
}

export async function listAdminCustomers() {
  const [users, orderAgg] = await Promise.all([
    User.find({ role: 'customer' }).sort({ createdAt: -1 }).lean(),
    Order.aggregate([
      {
        $group: {
          _id: '$user',
          orderCount: { $sum: 1 },
          totalSpent: {
            $sum: { $cond: [{ $eq: ['$paymentStatus', 'paid'] }, '$totalAmount', 0] },
          },
        },
      },
    ]),
  ]);

  const statsMap = new Map(orderAgg.map((row) => [String(row._id), row]));

  return users.map((u) => {
    const stats = statsMap.get(String(u._id));
    return {
      id: String(u._id),
      name: u.name,
      email: u.email,
      phone: u.phone || '',
      isActive: u.isActive,
      addressCount: u.addresses?.length ?? 0,
      orderCount: stats?.orderCount ?? 0,
      totalSpent: stats?.totalSpent ?? 0,
      lastLoginAt: u.lastLoginAt,
      createdAt: u.createdAt,
    };
  });
}

export async function updateAdminCustomerStatus(adminUserId, customerId, isActive) {
  if (String(adminUserId) === String(customerId)) {
    throw new ApiError(400, 'You cannot disable your own active admin account.');
  }

  const user = await User.findById(customerId);
  if (!user) {
    throw new ApiError(404, 'Customer not found.');
  }
  if (user.role === 'admin') {
    throw new ApiError(403, 'Cannot modify another admin status from customer management.');
  }

  user.isActive = isActive;
  await user.save();

  return {
    id: String(user._id),
    name: user.name,
    email: user.email,
    isActive: user.isActive,
  };
}

export async function listAdminCoupons() {
  return Coupon.find().sort({ createdAt: -1 }).lean();
}

export async function createAdminCoupon(data) {
  const exists = await Coupon.exists({ code: data.code });
  if (exists) {
    throw new ApiError(409, `Coupon code "${data.code}" already exists.`);
  }
  const coupon = await Coupon.create(data);
  return coupon.toObject();
}

export async function updateAdminCoupon(couponId, data) {
  const coupon = await Coupon.findById(couponId);
  if (!coupon) {
    throw new ApiError(404, 'Coupon not found.');
  }

  const conflict = await Coupon.exists({ code: data.code, _id: { $ne: couponId } });
  if (conflict) {
    throw new ApiError(409, `Another coupon already uses code "${data.code}".`);
  }

  Object.assign(coupon, data);
  await coupon.save();
  return coupon.toObject();
}

export async function deleteAdminCoupon(couponId) {
  const deleted = await Coupon.findByIdAndDelete(couponId);
  if (!deleted) {
    throw new ApiError(404, 'Coupon not found.');
  }
  return { id: String(deleted._id), code: deleted.code };
}

export async function getSalesReport(days = 30) {
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const [dailySeries, topProducts, summaryAgg] = await Promise.all([
    Order.aggregate([
      { $match: { createdAt: { $gte: startDate }, paymentStatus: 'paid' } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          revenue: { $sum: '$totalAmount' },
          orders: { $sum: 1 },
          discounts: { $sum: '$discountAmount' },
        },
      },
      { $sort: { _id: 1 } },
    ]),
    Order.aggregate([
      { $match: { createdAt: { $gte: startDate }, paymentStatus: 'paid' } },
      { $unwind: '$items' },
      {
        $group: {
          _id: '$items.slug',
          name: { $first: '$items.name' },
          unitsSold: { $sum: '$items.quantity' },
          revenue: { $sum: '$items.lineTotal' },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 10 },
    ]),
    Order.aggregate([
      { $match: { createdAt: { $gte: startDate } } },
      {
        $group: {
          _id: '$paymentStatus',
          count: { $sum: 1 },
          amount: { $sum: '$totalAmount' },
        },
      },
    ]),
  ]);

  return {
    days,
    startDate: startDate.toISOString(),
    dailySeries: dailySeries.map((d) => ({
      date: d._id,
      revenue: d.revenue,
      orders: d.orders,
      discounts: d.discounts,
    })),
    topProducts: topProducts.map((p) => ({
      slug: p._id,
      name: p.name,
      unitsSold: p.unitsSold,
      revenue: p.revenue,
    })),
    paymentSummary: summaryAgg.map((row) => ({
      paymentStatus: row._id,
      count: row.count,
      amount: row.amount,
    })),
  };
}

