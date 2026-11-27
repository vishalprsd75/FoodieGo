const express = require('express');
const {
  getRestaurantReviews,
  createReview,
  deleteReview,
  getMyReviews,
} = require('../controllers/reviewController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Customer routes
router.get('/me', protect, getMyReviews);
router.post('/', protect, createReview);

// Public route
router.get('/restaurant/:restaurantId', getRestaurantReviews);

// Admin route
router.delete('/:id', protect, authorize('admin'), deleteReview);

module.exports = router;
