const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const User = require('../models/User');
const Payment = require('../models/Payment');

// @desc    Get delivery partner dashboard stats
// @route   GET /api/delivery/dashboard
// @access  Private/Delivery
const getDeliveryDashboard = asyncHandler(async (req, res) => {
  const partnerId = req.user._id;

  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);
  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  // Today's earnings
  const todayEarningsResult = await Order.aggregate([
    {
      $match: {
        deliveryPartner: partnerId,
        status: 'delivered',
        updatedAt: { $gte: todayStart, $lte: todayEnd },
      },
    },
    { $group: { _id: null, earnings: { $sum: '$deliveryEarnings' } } },
  ]);
  const todaysEarnings =
    todayEarningsResult.length > 0 ? todayEarningsResult[0].earnings : 0;

  // Total deliveries
  const totalDeliveries = await Order.countDocuments({
    deliveryPartner: partnerId,
    status: 'delivered',
  });

  // Pending (assigned but not yet delivered)
  const pendingCount = await Order.countDocuments({
    deliveryPartner: partnerId,
    status: { $in: ['assigned', 'pickedup', 'out_for_delivery'] },
  });

  // Completed today
  const completedToday = await Order.countDocuments({
    deliveryPartner: partnerId,
    status: 'delivered',
    updatedAt: { $gte: todayStart, $lte: todayEnd },
  });

  // Weekly earnings (last 7 days)
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);
  weekStart.setHours(0, 0, 0, 0);

  const weeklyEarningsResult = await Order.aggregate([
    {
      $match: {
        deliveryPartner: partnerId,
        status: 'delivered',
        updatedAt: { $gte: weekStart },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$updatedAt' } },
        earnings: { $sum: '$deliveryEarnings' },
        count: { $sum: 1 },
      },
    },
    { $sort: { _id: 1 } },
  ]);

  res.status(200).json({
    success: true,
    data: {
      todaysEarnings,
      totalDeliveries,
      pendingCount,
      completedToday,
      weeklyEarnings: weeklyEarningsResult,
    },
  });
});

// @desc    Get pending deliveries for delivery partner
// @route   GET /api/delivery/pending
// @access  Private/Delivery
const getPendingDeliveries = asyncHandler(async (req, res) => {
  const partnerId = req.user._id;

  // Orders assigned to this partner or ready orders not yet assigned
  const orders = await Order.find({
    $or: [
      { deliveryPartner: partnerId, status: 'assigned' },
      { status: 'ready', deliveryPartner: { $exists: false } },
      { status: 'ready', deliveryPartner: null },
    ],
  })
    .populate('user', 'name phone')
    .populate('restaurant', 'name image address phone')
    .populate('items.foodItem', 'name price')
    .sort({ createdAt: -1 });

  res.status(200).json({
    success: true,
    count: orders.length,
    data: orders,
  });
});

// @desc    Get active delivery (currently in progress)
// @route   GET /api/delivery/active
// @access  Private/Delivery
const getActiveDelivery = asyncHandler(async (req, res) => {
  const partnerId = req.user._id;

  const activeOrder = await Order.findOne({
    deliveryPartner: partnerId,
    status: { $in: ['assigned', 'pickedup', 'out_for_delivery'] },
  })
    .populate('user', 'name phone address')
    .populate('restaurant', 'name image address phone')
    .populate('items.foodItem', 'name price')
    .sort({ updatedAt: -1 });

  res.status(200).json({
    success: true,
    data: activeOrder,
  });
});

// @desc    Accept a delivery order
// @route   PUT /api/delivery/:id/accept
// @access  Private/Delivery
const acceptDelivery = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (!['ready', 'assigned'].includes(order.status)) {
    res.status(400);
    throw new Error('This order cannot be accepted at its current status');
  }

  order.deliveryPartner = req.user._id;
  order.status = 'assigned';
  order.statusHistory.push({
    status: 'assigned',
    timestamp: new Date(),
    note: `Accepted by delivery partner: ${req.user.name}`,
  });

  await order.save();

  const updatedOrder = await Order.findById(order._id)
    .populate('user', 'name phone')
    .populate('restaurant', 'name image address phone')
    .populate('items.foodItem', 'name price');

  if (req.io) {
    req.io.to(`order_${updatedOrder._id}`).emit('orderStatusUpdate', updatedOrder);
    req.io.to('admin').emit('orderStatusUpdate', updatedOrder);
  }

  res.status(200).json({
    success: true,
    data: updatedOrder,
  });
});

// @desc    Reject a delivery order
// @route   PUT /api/delivery/:id/reject
// @access  Private/Delivery
const rejectDelivery = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // Only reject if assigned to this partner
  if (
    order.deliveryPartner &&
    order.deliveryPartner.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error('Not authorized to reject this delivery');
  }

  // Reset assignment so order can be reassigned
  order.deliveryPartner = undefined;
  order.status = 'ready';
  order.statusHistory.push({
    status: 'ready',
    timestamp: new Date(),
    note: `Delivery rejected by partner: ${req.user.name}. Awaiting reassignment.`,
  });

  await order.save();

  res.status(200).json({
    success: true,
    message: 'Delivery rejected successfully',
    data: order,
  });
});

// @desc    Update delivery status (pickedup, out_for_delivery, delivered)
// @route   PUT /api/delivery/:id/status
// @access  Private/Delivery
const updateDeliveryStatus = asyncHandler(async (req, res) => {
  let { status, note } = req.body;
  if (status === 'picked_up') status = 'pickedup';

  const validStatuses = ['pickedup', 'out_for_delivery', 'delivered'];
  if (!validStatuses.includes(status)) {
    res.status(400);
    throw new Error(
      'Invalid status. Must be one of: pickedup, out_for_delivery, delivered'
    );
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (
    !order.deliveryPartner ||
    order.deliveryPartner.toString() !== req.user._id.toString()
  ) {
    res.status(403);
    throw new Error('Not authorized to update this delivery');
  }

  order.status = status;
  order.statusHistory.push({
    status,
    timestamp: new Date(),
    note: note || `Delivery status updated to ${status}`,
  });

  // Handle delivered status
  if (status === 'delivered') {
    // Update delivery partner stats
    const partner = await User.findById(req.user._id);
    if (partner) {
      partner.totalDeliveries = (partner.totalDeliveries || 0) + 1;
      partner.totalEarnings =
        (partner.totalEarnings || 0) + (order.deliveryEarnings || 0);
      await partner.save();
    }

    // Set payment status to paid for COD orders
    if (order.paymentMethod === 'cod') {
      order.paymentStatus = 'paid';
    }

    // Update payment record
    if (order.paymentMethod === 'cod') {
      await Payment.findOneAndUpdate(
        { order: order._id },
        { status: 'paid', paidAt: new Date() }
      );
    }
  }

  await order.save();

  const updatedOrder = await Order.findById(order._id)
    .populate('user', 'name phone address')
    .populate('restaurant', 'name image address phone')
    .populate('items.foodItem', 'name price');

  if (req.io) {
    req.io.to(`order_${updatedOrder._id}`).emit('orderStatusUpdate', updatedOrder);
    req.io.to('admin').emit('orderStatusUpdate', updatedOrder);
    req.io.to('delivery').emit('orderStatusUpdate', updatedOrder);
  }

  res.status(200).json({
    success: true,
    data: updatedOrder,
  });
});

// @desc    Get delivery history for partner
// @route   GET /api/delivery/history
// @access  Private/Delivery
const getDeliveryHistory = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const orders = await Order.find({
    deliveryPartner: req.user._id,
    status: 'delivered',
  })
    .populate('user', 'name phone')
    .populate('restaurant', 'name image address')
    .populate('items.foodItem', 'name price')
    .sort({ updatedAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Order.countDocuments({
    deliveryPartner: req.user._id,
    status: 'delivered',
  });

  res.status(200).json({
    success: true,
    count: orders.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: orders,
  });
});

// @desc    Toggle delivery partner availability
// @route   PUT /api/delivery/toggle-availability
// @access  Private/Delivery
const toggleAvailability = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  if (!user) {
    res.status(404);
    throw new Error('User not found');
  }

  user.isAvailable = !user.isAvailable;
  await user.save();

  res.status(200).json({
    success: true,
    message: `Availability set to ${user.isAvailable ? 'online' : 'offline'}`,
    data: { isAvailable: user.isAvailable },
  });
});

// @desc    Get earnings history / breakdown
// @route   GET /api/delivery/earnings
// @access  Private/Delivery
const getEarningsHistory = asyncHandler(async (req, res) => {
  const partnerId = req.user._id;

  // Daily earnings for the last 30 days
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  thirtyDaysAgo.setHours(0, 0, 0, 0);

  const dailyEarnings = await Order.aggregate([
    {
      $match: {
        deliveryPartner: partnerId,
        status: 'delivered',
        updatedAt: { $gte: thirtyDaysAgo },
      },
    },
    {
      $group: {
        _id: { $dateToString: { format: '%Y-%m-%d', date: '$updatedAt' } },
        earnings: { $sum: '$deliveryEarnings' },
        deliveries: { $sum: 1 },
      },
    },
    { $sort: { _id: -1 } },
  ]);

  // Total earnings
  const totalResult = await Order.aggregate([
    {
      $match: {
        deliveryPartner: partnerId,
        status: 'delivered',
      },
    },
    {
      $group: {
        _id: null,
        totalEarnings: { $sum: '$deliveryEarnings' },
        totalDeliveries: { $sum: 1 },
      },
    },
  ]);

  const totals = totalResult.length > 0
    ? totalResult[0]
    : { totalEarnings: 0, totalDeliveries: 0 };

  // Weekly summary
  const weekStart = new Date();
  weekStart.setDate(weekStart.getDate() - 7);
  weekStart.setHours(0, 0, 0, 0);

  const weeklyResult = await Order.aggregate([
    {
      $match: {
        deliveryPartner: partnerId,
        status: 'delivered',
        updatedAt: { $gte: weekStart },
      },
    },
    {
      $group: {
        _id: null,
        weeklyEarnings: { $sum: '$deliveryEarnings' },
        weeklyDeliveries: { $sum: 1 },
      },
    },
  ]);

  const weekly = weeklyResult.length > 0
    ? weeklyResult[0]
    : { weeklyEarnings: 0, weeklyDeliveries: 0 };

  res.status(200).json({
    success: true,
    data: {
      totalEarnings: totals.totalEarnings,
      totalDeliveries: totals.totalDeliveries,
      weeklyEarnings: weekly.weeklyEarnings,
      weeklyDeliveries: weekly.weeklyDeliveries,
      dailyBreakdown: dailyEarnings,
    },
  });
});

module.exports = {
  getDeliveryDashboard,
  getPendingDeliveries,
  getActiveDelivery,
  acceptDelivery,
  rejectDelivery,
  updateDeliveryStatus,
  getDeliveryHistory,
  toggleAvailability,
  getEarningsHistory,
};
