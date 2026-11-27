const express = require('express');
const router = express.Router();

const {
  getAllRestaurants,
  getRestaurant,
  createRestaurant,
  updateRestaurant,
  deleteRestaurant,
  toggleRestaurantStatus,
  getRestaurantMenu,
  addRestaurantOffer,
  removeRestaurantOffer,
  getPopularRestaurants,
  getNearbyRestaurants,
  searchRestaurants,
} = require('../controllers/restaurantController');

const { protect, authorize } = require('../middleware/auth');

// Public routes — specific paths BEFORE /:id
router.get('/', getAllRestaurants);
router.get('/popular', getPopularRestaurants);
router.get('/nearby', getNearbyRestaurants);
router.get('/search', searchRestaurants);

// Public routes — parameterised
router.get('/:id', getRestaurant);
router.get('/:id/menu', getRestaurantMenu);

// Admin-only routes
router.post('/', protect, authorize('admin'), createRestaurant);
router.put('/:id', protect, authorize('admin'), updateRestaurant);
router.delete('/:id', protect, authorize('admin'), deleteRestaurant);
router.patch('/:id/toggle', protect, authorize('admin'), toggleRestaurantStatus);
router.post('/:id/offers', protect, authorize('admin'), addRestaurantOffer);
router.delete('/:id/offers/:offerId', protect, authorize('admin'), removeRestaurantOffer);

module.exports = router;
