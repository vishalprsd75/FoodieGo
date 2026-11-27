const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

router.use(protect);

// Admin-only routes (placed before /:id to avoid conflicts)
router.get('/stats', authorize('admin'), getOrderStats);
router.get('/recent', authorize('admin'), getRecentOrders);

// Customer routes
router.get('/my-orders', getMyOrders);

// CRUD
router.route('/')
  .get(authorize('admin'), getAllOrders)
  .post(createOrder);

router.route('/:id')
  .get(getOrderById);

// Status & actions
router.put('/:id/status', authorize('admin', 'delivery'), updateOrderStatus);
router.put('/:id/cancel', cancelOrder);
router.put('/:id/assign', authorize('admin'), assignDeliveryPartner);
router.put('/:id/assign-delivery', authorize('admin'), assignDeliveryPartner);
router.put('/:id/rate', rateOrder);

module.exports = router;
