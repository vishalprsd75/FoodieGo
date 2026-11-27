const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const Order = require('../models/Order');
const FoodItem = require('../models/FoodItem');
const Payment = require('../models/Payment');
const Review = require('../models/Review');
const Coupon = require('../models/Coupon');

// ==================== DASHBOARD ====================

// @desc    Get dashboard statistics
// @route   GET /api/admin/dashboard
// @access  Admin
const getDashboardStats = asyncHandler(async (req, res) => {
  const [
    totalRevenue,
    totalOrders,
    totalCustomers,
    totalRestaurants,
    totalDeliveryPartners,
    activeDeliveries,
    pendingOrders,
    cancelledOrders,
  ] = await Promise.all([
    Order.aggregate([
      { $match: { status: 'delivered' } },
      { $group: { _id: null, total: { $sum: '$total' } } },
    ]),
    Order.countDocuments(),
    User.countDocuments({ role: 'customer' }),
    Restaurant.countDocuments(),
    User.countDocuments({ role: { $in: ['delivery', 'deliveryPartner'] } }),
    Order.countDocuments({ status: { $in: ['assigned', 'pickedup', 'out_for_delivery'] } }),
    Order.countDocuments({ status: 'placed' }),
    Order.countDocuments({ status: 'cancelled' }),
  ]);

  res.status(200).json({
    success: true,
    data: {
      totalRevenue: totalRevenue.length > 0 ? totalRevenue[0].total : 0,
      totalOrders,
      totalCustomers,
      totalRestaurants,
      totalDeliveryPartners,
      activeDeliveries,
      pendingOrders,
      cancelledOrders,
    },
  });
});

// ==================== ANALYTICS ====================

// @desc    Get monthly revenue for last 12 months
// @route   GET /api/admin/analytics/revenue
// @access  Admin
const getRevenueAnalytics = asyncHandler(async (req, res) => {
  const twelveMonthsAgo = new Date();
  twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);

  const revenueData = await Order.aggregate([
    {
      $match: {
        status: 'delivered',
        createdAt: { $gte: twelveMonthsAgo },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
        },
        revenue: { $sum: '$totalAmount' },
        orders: { $sum: 1 },
      },
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1 },
    },
  ]);

  res.status(200).json({
    success: true,
    data: revenueData,
  });
});

// @desc    Get daily order counts for last 30 days
// @route   GET /api/admin/analytics/orders
// @access  Admin
const getOrderAnalytics = asyncHandler(async (req, res) => {
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const orderData = await Order.aggregate([
    {
      $match: {
        createdAt: { $gte: thirtyDaysAgo },
      },
    },
    {
      $group: {
        _id: {
          year: { $year: '$createdAt' },
          month: { $month: '$createdAt' },
          day: { $dayOfMonth: '$createdAt' },
        },
        count: { $sum: 1 },
        revenue: { $sum: '$totalAmount' },
      },
    },
    {
      $sort: { '_id.year': 1, '_id.month': 1, '_id.day': 1 },
    },
  ]);

  res.status(200).json({
    success: true,
    data: orderData,
  });
});

// @desc    Get top 5 restaurants by order count
// @route   GET /api/admin/analytics/top-restaurants
// @access  Admin
const getTopRestaurants = asyncHandler(async (req, res) => {
  const topRestaurants = await Order.aggregate([
    {
      $group: {
        _id: '$restaurant',
        orderCount: { $sum: 1 },
        totalRevenue: { $sum: '$totalAmount' },
      },
    },
    { $sort: { orderCount: -1 } },
    { $limit: 5 },
    {
      $lookup: {
        from: 'restaurants',
        localField: '_id',
        foreignField: '_id',
        as: 'restaurant',
      },
    },
    { $unwind: '$restaurant' },
    {
      $project: {
        _id: 1,
        orderCount: 1,
        totalRevenue: 1,
        'restaurant.name': 1,
        'restaurant.images': 1,
        'restaurant.rating': 1,
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: topRestaurants,
  });
});

// @desc    Get top 10 most ordered food items
// @route   GET /api/admin/analytics/popular-items
// @access  Admin
const getPopularItems = asyncHandler(async (req, res) => {
  const popularItems = await Order.aggregate([
    { $unwind: '$items' },
    {
      $group: {
        _id: '$items.foodItem',
        orderCount: { $sum: '$items.quantity' },
        totalRevenue: { $sum: { $multiply: ['$items.price', '$items.quantity'] } },
      },
    },
    { $sort: { orderCount: -1 } },
    { $limit: 10 },
    {
      $lookup: {
        from: 'fooditems',
        localField: '_id',
        foreignField: '_id',
        as: 'foodItem',
      },
    },
    { $unwind: '$foodItem' },
    {
      $project: {
        _id: 1,
        orderCount: 1,
        totalRevenue: 1,
        'foodItem.name': 1,
        'foodItem.price': 1,
        'foodItem.images': 1,
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: popularItems,
  });
});

// @desc    Get order status distribution
// @route   GET /api/admin/analytics/order-status
// @access  Admin
const getOrderStatusDistribution = asyncHandler(async (req, res) => {
  const statusDistribution = await Order.aggregate([
    {
      $group: {
        _id: '$status',
        count: { $sum: 1 },
      },
    },
    { $sort: { count: -1 } },
  ]);

  res.status(200).json({
    success: true,
    data: statusDistribution,
  });
});

// ==================== CUSTOMER MANAGEMENT ====================

// @desc    Get all customers
// @route   GET /api/admin/customers
// @access  Admin
const getAllCustomers = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const query = { role: 'customer' };

  if (req.query.search) {
    query.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
      { phone: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  if (req.query.isActive !== undefined) {
    query.isActive = req.query.isActive === 'true';
  }

  const [customers, total] = await Promise.all([
    User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: customers,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// @desc    Get customer by ID with order history
// @route   GET /api/admin/customers/:id
// @access  Admin
const getCustomerById = asyncHandler(async (req, res) => {
  const customer = await User.findById(req.params.id).select('-password');

  if (!customer) {
    res.status(404);
    throw new Error('Customer not found');
  }

  const orders = await Order.find({ user: req.params.id })
    .populate('restaurant', 'name')
    .sort({ createdAt: -1 })
    .limit(20);

  const orderStats = await Order.aggregate([
    { $match: { user: customer._id } },
    {
      $group: {
        _id: null,
        totalOrders: { $sum: 1 },
        totalSpent: { $sum: '$totalAmount' },
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: {
      customer,
      orders,
      stats: orderStats.length > 0 ? orderStats[0] : { totalOrders: 0, totalSpent: 0 },
    },
  });
});

// @desc    Toggle customer active status
// @route   PATCH /api/admin/customers/:id/toggle
// @access  Admin
const toggleCustomerStatus = asyncHandler(async (req, res) => {
  const customer = await User.findById(req.params.id);

  if (!customer) {
    res.status(404);
    throw new Error('Customer not found');
  }

  if (customer.role !== 'customer') {
    res.status(400);
    throw new Error('User is not a customer');
  }

  customer.isActive = !customer.isActive;
  await customer.save();

  res.status(200).json({
    success: true,
    data: customer,
    message: `Customer ${customer.isActive ? 'activated' : 'deactivated'} successfully`,
  });
});

// ==================== DELIVERY PARTNER MANAGEMENT ====================

// @desc    Get all delivery partners
// @route   GET /api/admin/delivery-partners
// @access  Admin
const getAllDeliveryPartners = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const query = { role: { $in: ['delivery', 'deliveryPartner'] } };

  if (req.query.search) {
    query.$or = [
      { name: { $regex: req.query.search, $options: 'i' } },
      { email: { $regex: req.query.search, $options: 'i' } },
      { phone: { $regex: req.query.search, $options: 'i' } },
    ];
  }

  if (req.query.isActive !== undefined) {
    query.isActive = req.query.isActive === 'true';
  }

  const [partners, total] = await Promise.all([
    User.find(query)
      .select('-password')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    User.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: partners,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// @desc    Get delivery partner by ID with delivery history & earnings
// @route   GET /api/admin/delivery-partners/:id
// @access  Admin
const getDeliveryPartnerById = asyncHandler(async (req, res) => {
  const partner = await User.findById(req.params.id).select('-password');

  if (!partner) {
    res.status(404);
    throw new Error('Delivery partner not found');
  }

  const deliveries = await Order.find({ deliveryPartner: req.params.id })
    .populate('restaurant', 'name')
    .populate('user', 'name')
    .sort({ createdAt: -1 })
    .limit(20);

  const earningsData = await Order.aggregate([
    {
      $match: {
        deliveryPartner: partner._id,
        status: 'delivered',
      },
    },
    {
      $group: {
        _id: null,
        totalDeliveries: { $sum: 1 },
        totalEarnings: { $sum: '$deliveryFee' },
      },
    },
  ]);

  res.status(200).json({
    success: true,
    data: {
      partner,
      deliveries,
      earnings: earningsData.length > 0
        ? earningsData[0]
        : { totalDeliveries: 0, totalEarnings: 0 },
    },
  });
});

// @desc    Toggle delivery partner active status
// @route   PATCH /api/admin/delivery-partners/:id/toggle
// @access  Admin
const togglePartnerStatus = asyncHandler(async (req, res) => {
  const partner = await User.findById(req.params.id);

  if (!partner) {
    res.status(404);
    throw new Error('Delivery partner not found');
  }

  if (!['delivery', 'deliveryPartner'].includes(partner.role)) {
    res.status(400);
    throw new Error('User is not a delivery partner');
  }

  partner.isActive = !partner.isActive;
  await partner.save();

  res.status(200).json({
    success: true,
    data: partner,
    message: `Delivery partner ${partner.isActive ? 'activated' : 'deactivated'} successfully`,
  });
});

// ==================== PAYMENTS ====================

// @desc    Get all payments
// @route   GET /api/admin/payments
// @access  Admin
const getPayments = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const query = {};

  if (req.query.method) {
    query.method = req.query.method;
  }

  if (req.query.status) {
    query.status = req.query.status;
  }

  if (req.query.startDate && req.query.endDate) {
    query.createdAt = {
      $gte: new Date(req.query.startDate),
      $lte: new Date(req.query.endDate),
    };
  }

  const [payments, total] = await Promise.all([
    Payment.find(query)
      .populate('user', 'name email')
      .populate('order', 'orderNumber totalAmount')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Payment.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: payments,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// @desc    Get payment statistics
// @route   GET /api/admin/payments/stats
// @access  Admin
const getPaymentStats = asyncHandler(async (req, res) => {
  const [byMethod, byStatus] = await Promise.all([
    Payment.aggregate([
      {
        $group: {
          _id: '$method',
          count: { $sum: 1 },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { total: -1 } },
    ]),
    Payment.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          total: { $sum: '$amount' },
        },
      },
      { $sort: { count: -1 } },
    ]),
  ]);

  const totalVolume = byStatus.reduce((acc, s) => acc + (s.total || 0), 0);
  const onlineTotal = byMethod.find((m) => m._id === 'online')?.total || 0;
  const codTotal = byMethod.find((m) => m._id === 'cod')?.total || 0;
  const restaurantPayouts = Math.round(totalVolume * 0.85);
  const riderPayouts = Math.round(totalVolume * 0.1);

  res.status(200).json({
    success: true,
    data: {
      totalVolume,
      onlineTotal,
      codTotal,
      restaurantPayouts,
      riderPayouts,
      byMethod,
      byStatus,
    },
  });
});

// ==================== PLATFORM SETTINGS ====================

// @desc    Get platform settings
// @route   GET /api/admin/settings
// @access  Admin
const getPlatformSettings = asyncHandler(async (req, res) => {
  // Hardcoded demo settings
  const settings = {
    platformName: 'FoodieGo',
    commission: 15,
    deliveryFee: 30,
    taxRate: 5,
    currency: 'INR',
    supportEmail: 'support@foodiego.com',
    supportPhone: '+91-9876543210',
    minOrderAmount: 100,
    maxDeliveryRadius: 10,
  };

  res.status(200).json({
    success: true,
    data: settings,
  });
});

// @desc    Update platform settings
// @route   PUT /api/admin/settings
// @access  Admin
const updatePlatformSettings = asyncHandler(async (req, res) => {
  // Demo: just return success
  res.status(200).json({
    success: true,
    message: 'Platform settings updated successfully',
    data: req.body,
  });
});

module.exports = {
  getDashboardStats,
  getRevenueAnalytics,
  getOrderAnalytics,
  getTopRestaurants,
  getPopularItems,
  getOrderStatusDistribution,
  getAllCustomers,
  getCustomerById,
  toggleCustomerStatus,
  getAllDeliveryPartners,
  getDeliveryPartnerById,
  togglePartnerStatus,
  getPayments,
  getPaymentStats,
  getPlatformSettings,
  updatePlatformSettings,
};
