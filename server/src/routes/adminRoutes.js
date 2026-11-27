const express = require('express');
const {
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
} = require('../controllers/adminController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// All routes require admin authentication
router.use(protect, authorize('admin'));

// Dashboard
router.get('/dashboard', getDashboardStats);

// Analytics
router.get('/analytics/revenue', getRevenueAnalytics);
router.get('/analytics/orders', getOrderAnalytics);
router.get('/analytics/top-restaurants', getTopRestaurants);
router.get('/analytics/popular-items', getPopularItems);
router.get('/analytics/order-status', getOrderStatusDistribution);

// Direct analytics aliases for client API
router.get('/top-restaurants', getTopRestaurants);
router.get('/popular-items', getPopularItems);
router.get('/order-status', getOrderStatusDistribution);

// Customer management
router.get('/customers', getAllCustomers);
router.get('/customers/:id', getCustomerById);
router.patch('/customers/:id/toggle', toggleCustomerStatus);

// Delivery partner management
router.get('/delivery-partners', getAllDeliveryPartners);
router.get('/delivery-partners/:id', getDeliveryPartnerById);
router.patch('/delivery-partners/:id/toggle', togglePartnerStatus);

// Payments
router.get('/payments/stats', getPaymentStats);
router.get('/payment-stats', getPaymentStats);
router.get('/payments', getPayments);

// Platform settings
router.get('/settings', getPlatformSettings);
router.put('/settings', updatePlatformSettings);

module.exports = router;
