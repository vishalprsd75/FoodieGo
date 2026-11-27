const asyncHandler = require('express-async-handler');
const Order = require('../models/Order');
const Cart = require('../models/Cart');
const FoodItem = require('../models/FoodItem');
const Restaurant = require('../models/Restaurant');
const User = require('../models/User');
const Payment = require('../models/Payment');

// @desc    Create order from cart
// @route   POST /api/orders
// @access  Private
const createOrder = asyncHandler(async (req, res) => {
  const { deliveryAddress, paymentMethod, estimatedDeliveryTime, deliveryDistance } = req.body;

  if (!deliveryAddress || !paymentMethod) {
    res.status(400);
    throw new Error('Please provide delivery address and payment method');
  }

  const cart = await Cart.findOne({ user: req.user._id }).populate('items.foodItem');
  if (!cart || cart.items.length === 0) {
    res.status(400);
    throw new Error('Cart is empty');
  }

  // Build order items from cart with complete snapshot
  const orderItems = cart.items.map((item) => ({
    foodItem: item.foodItem._id || item.foodItem,
    name: item.foodItem?.name || 'Dish Item',
    quantity: item.quantity,
    price: item.price,
    itemTotal: item.itemTotal,
    isVeg: item.foodItem?.isVeg ?? true,
    image: item.foodItem?.image || '',
  }));

  // Generate unique order number
  const orderNumber = `FG-${Date.now()}-${Math.floor(Math.random() * 1000)
    .toString()
    .padStart(3, '0')}`;

  const paymentStatus = paymentMethod === 'online' ? 'paid' : 'pending';

  const order = await Order.create({
    orderNumber,
    user: req.user._id,
    restaurant: cart.restaurant,
    items: orderItems,
    deliveryAddress,
    paymentMethod,
    paymentStatus,
    subtotal: cart.subtotal,
    deliveryCharge: cart.deliveryCharge,
    tax: cart.tax,
    discount: cart.discount,
    couponCode: cart.couponCode,
    total: cart.total,
    estimatedDeliveryTime: estimatedDeliveryTime || 30,
    deliveryDistance: deliveryDistance || 0,
    status: 'placed',
    statusHistory: [
      {
        status: 'placed',
        timestamp: new Date(),
        note: 'Order placed successfully',
      },
    ],
  });

  // Create payment record
  const payment = await Payment.create({
    order: order._id,
    user: req.user._id,
    amount: order.total,
    method: paymentMethod,
    status: paymentStatus,
    transactionId:
      paymentMethod === 'online'
        ? `TXN-${Date.now()}-${Math.floor(Math.random() * 10000)}`
        : undefined,
    paidAt: paymentMethod === 'online' ? new Date() : undefined,
  });

  // Clear cart after successful order
  cart.items = [];
  cart.restaurant = undefined;
  cart.subtotal = 0;
  cart.deliveryCharge = 0;
  cart.tax = 0;
  cart.discount = 0;
  cart.couponCode = undefined;
  cart.total = 0;
  await cart.save();

  const populatedOrder = await Order.findById(order._id)
    .populate('user', 'name email phone')
    .populate('restaurant', 'name image address phone')
    .populate('items.foodItem', 'name image price');

  if (req.io) {
    req.io.to('admin').emit('newOrder', populatedOrder);
    req.io.to(`order_${populatedOrder._id}`).emit('orderStatusUpdate', populatedOrder);
  }

  res.status(201).json({
    success: true,
    data: populatedOrder,
  });
});

// @desc    Get logged-in customer's orders
// @route   GET /api/orders/my-orders
// @access  Private
const getMyOrders = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const orders = await Order.find({ user: req.user._id })
    .populate('restaurant', 'name image address')
    .populate('items.foodItem', 'name image price')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Order.countDocuments({ user: req.user._id });

  res.status(200).json({
    success: true,
    count: orders.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: orders,
  });
});

// @desc    Get single order by ID
// @route   GET /api/orders/:id
// @access  Private
const getOrderById = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate('user', 'name email phone')
    .populate('restaurant', 'name image address phone')
    .populate('items.foodItem', 'name image price category')
    .populate('deliveryPartner', 'name phone');

  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // Authorization check: Admins retain access to all orders, Customers access only own, Delivery partners access only assigned
  if (req.user.role === 'admin') {
    // Admin retains access to all orders
  } else if (req.user.role === 'customer') {
    const orderUserId = order.user?._id ? order.user._id.toString() : order.user?.toString();
    if (orderUserId !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to view this order');
    }
  } else if (req.user.role === 'delivery') {
    const partnerId = order.deliveryPartner?._id
      ? order.deliveryPartner._id.toString()
      : order.deliveryPartner
      ? order.deliveryPartner.toString()
      : null;
    if (!partnerId || partnerId !== req.user._id.toString()) {
      res.status(403);
      throw new Error('Not authorized to view this order');
    }
  } else {
    res.status(403);
    throw new Error('Not authorized to view this order');
  }

  res.status(200).json({
    success: true,
    data: order,
  });
});

// @desc    Get all orders (admin)
// @route   GET /api/orders
// @access  Private/Admin
const getAllOrders = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 20;
  const skip = (page - 1) * limit;

  const filter = {};

  // Filter by status
  if (req.query.status) {
    filter.status = req.query.status;
  }

  // Filter by date range
  if (req.query.startDate || req.query.endDate) {
    filter.createdAt = {};
    if (req.query.startDate) {
      filter.createdAt.$gte = new Date(req.query.startDate);
    }
    if (req.query.endDate) {
      filter.createdAt.$lte = new Date(req.query.endDate);
    }
  }

  // Search by order number
  if (req.query.search) {
    filter.orderNumber = { $regex: req.query.search, $options: 'i' };
  }

  const orders = await Order.find(filter)
    .populate('user', 'name email phone')
    .populate('restaurant', 'name image')
    .populate('deliveryPartner', 'name phone')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  const total = await Order.countDocuments(filter);

  res.status(200).json({
    success: true,
    count: orders.length,
    total,
    page,
    pages: Math.ceil(total / limit),
    data: orders,
  });
});

// @desc    Update order status
// @route   PUT /api/orders/:id/status
// @access  Private/Admin/Delivery
const updateOrderStatus = asyncHandler(async (req, res) => {
  const { status, note } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const validStatuses = [
    'placed',
    'confirmed',
    'preparing',
    'ready',
    'assigned',
    'pickedup',
    'out_for_delivery',
    'delivered',
    'cancelled',
  ];

  if (!validStatuses.includes(status)) {
    res.status(400);
    throw new Error('Invalid status');
  }

  order.status = status;
  order.statusHistory.push({
    status,
    timestamp: new Date(),
    note: note || `Order status updated to ${status}`,
  });

  // If status is 'assigned', set delivery partner
  if (status === 'assigned' && req.body.deliveryPartner) {
    order.deliveryPartner = req.body.deliveryPartner;
  }

  // If delivered, update delivery partner stats and payment status
  if (status === 'delivered') {
    if (order.deliveryPartner) {
      const partner = await User.findById(order.deliveryPartner);
      if (partner) {
        partner.totalDeliveries = (partner.totalDeliveries || 0) + 1;
        partner.totalEarnings =
          (partner.totalEarnings || 0) + (order.deliveryEarnings || 0);
        await partner.save();
      }
    }

    // Set payment to paid for COD orders on delivery
    if (order.paymentMethod === 'cod') {
      order.paymentStatus = 'paid';
    }
  }

  await order.save();

  const updatedOrder = await Order.findById(order._id)
    .populate('user', 'name email phone')
    .populate('restaurant', 'name image address')
    .populate('deliveryPartner', 'name phone');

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

// @desc    Cancel order
// @route   PUT /api/orders/:id/cancel
// @access  Private
const cancelOrder = asyncHandler(async (req, res) => {
  const { cancelReason } = req.body;

  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  // Only the order owner can cancel
  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to cancel this order');
  }

  // Can only cancel if status is 'placed' or 'confirmed'
  if (!['placed', 'confirmed'].includes(order.status)) {
    res.status(400);
    throw new Error(
      'Order can only be cancelled when status is placed or confirmed'
    );
  }

  order.status = 'cancelled';
  order.cancelReason = cancelReason || 'Cancelled by customer';
  order.statusHistory.push({
    status: 'cancelled',
    timestamp: new Date(),
    note: order.cancelReason,
  });

  await order.save();

  if (req.io) {
    req.io.to(`order_${order._id}`).emit('orderStatusUpdate', order);
    req.io.to('admin').emit('orderStatusUpdate', order);
  }

  res.status(200).json({
    success: true,
    data: order,
  });
});

// @desc    Assign delivery partner to order
// @route   PUT /api/orders/:id/assign
// @access  Private/Admin
const assignDeliveryPartner = asyncHandler(async (req, res) => {
  const { deliveryPartnerId } = req.body;

  if (!deliveryPartnerId) {
    res.status(400);
    throw new Error('Please provide a delivery partner ID');
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  const deliveryPartner = await User.findById(deliveryPartnerId);
  if (!deliveryPartner || deliveryPartner.role !== 'delivery') {
    res.status(404);
    throw new Error('Delivery partner not found');
  }

  order.deliveryPartner = deliveryPartnerId;
  order.status = 'assigned';
  order.statusHistory.push({
    status: 'assigned',
    timestamp: new Date(),
    note: `Assigned to delivery partner: ${deliveryPartner.name}`,
  });

  await order.save();

  const updatedOrder = await Order.findById(order._id)
    .populate('user', 'name email phone')
    .populate('restaurant', 'name image address')
    .populate('deliveryPartner', 'name phone');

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

// @desc    Rate a delivered order
// @route   PUT /api/orders/:id/rate
// @access  Private
const rateOrder = asyncHandler(async (req, res) => {
  const { rating, review } = req.body;

  if (!rating || rating < 1 || rating > 5) {
    res.status(400);
    throw new Error('Please provide a rating between 1 and 5');
  }

  const order = await Order.findById(req.params.id);
  if (!order) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (order.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('Not authorized to rate this order');
  }

  if (order.status !== 'delivered') {
    res.status(400);
    throw new Error('You can only rate delivered orders');
  }

  if (order.rating) {
    res.status(400);
    throw new Error('You have already rated this order');
  }

  order.rating = rating;
  order.review = review || '';

  await order.save();

  if (req.io) {
    req.io.to(`order_${order._id}`).emit('orderStatusUpdate', order);
    req.io.to('admin').emit('orderStatusUpdate', order);
  }

  res.status(200).json({
    success: true,
    data: order,
  });
});

// @desc    Get order statistics (admin)
// @route   GET /api/orders/stats
// @access  Private/Admin
const getOrderStats = asyncHandler(async (req, res) => {
  const todayStart = new Date();
  todayStart.setHours(0, 0, 0, 0);

  const todayEnd = new Date();
  todayEnd.setHours(23, 59, 59, 999);

  // Count by status
  const statusCounts = await Order.aggregate([
    { $group: { _id: '$status', count: { $sum: 1 } } },
  ]);

  const statusMap = {};
  statusCounts.forEach((s) => {
    statusMap[s._id] = s.count;
  });

  // Total revenue (from delivered orders)
  const revenueResult = await Order.aggregate([
    { $match: { status: 'delivered' } },
    { $group: { _id: null, totalRevenue: { $sum: '$total' } } },
  ]);
  const totalRevenue =
    revenueResult.length > 0 ? revenueResult[0].totalRevenue : 0;

  // Today's orders
  const todaysOrders = await Order.countDocuments({
    createdAt: { $gte: todayStart, $lte: todayEnd },
  });

  // Today's revenue
  const todayRevenueResult = await Order.aggregate([
    {
      $match: {
        status: 'delivered',
        createdAt: { $gte: todayStart, $lte: todayEnd },
      },
    },
    { $group: { _id: null, revenue: { $sum: '$total' } } },
  ]);
  const todaysRevenue =
    todayRevenueResult.length > 0 ? todayRevenueResult[0].revenue : 0;

  // Total orders count
  const totalOrders = await Order.countDocuments();

  res.status(200).json({
    success: true,
    data: {
      totalOrders,
      todaysOrders,
      totalRevenue,
      todaysRevenue,
      statusCounts: statusMap,
    },
  });
});

// @desc    Get recent orders (admin)
// @route   GET /api/orders/recent
// @access  Private/Admin
const getRecentOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate('user', 'name email')
    .populate('restaurant', 'name image')
    .populate('deliveryPartner', 'name phone')
    .sort({ createdAt: -1 })
    .limit(10);

  res.status(200).json({
    success: true,
    count: orders.length,
    data: orders,
  });
});

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  getAllOrders,
  updateOrderStatus,
  cancelOrder,
  assignDeliveryPartner,
  rateOrder,
  getOrderStats,
  getRecentOrders,
};
