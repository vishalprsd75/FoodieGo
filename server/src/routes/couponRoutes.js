const express = require('express');
const {
  getAllCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  toggleCoupon,
  validateCoupon,
} = require('../controllers/couponController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Customer route
router.post('/validate', protect, validateCoupon);

// Admin routes
router
  .route('/')
  .get(protect, authorize('admin'), getAllCoupons)
  .post(protect, authorize('admin'), createCoupon);

router
  .route('/:id')
  .put(protect, authorize('admin'), updateCoupon)
  .delete(protect, authorize('admin'), deleteCoupon);

router.patch('/:id/toggle', protect, authorize('admin'), toggleCoupon);

module.exports = router;
