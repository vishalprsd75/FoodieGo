const express = require('express');
const router = express.Router();
const {
  getAllFoodItems,
  getFoodItem,
  createFoodItem,
  updateFoodItem,
  deleteFoodItem,
  toggleAvailability,
  getBestsellers,
  getRecommended,
  searchFood,
  getFoodsByCategory,
} = require('../controllers/foodController');
const { protect, authorize } = require('../middleware/authMiddleware');

// Public routes (place specific routes before parameterized ones)
router.get('/bestsellers', getBestsellers);
router.get('/recommended', getRecommended);
router.get('/search', searchFood);
router.get('/category/:categoryId', getFoodsByCategory);

// Public CRUD routes
router.route('/')
  .get(getAllFoodItems)
  .post(protect, authorize('admin'), createFoodItem);

router.route('/:id')
  .get(getFoodItem)
  .put(protect, authorize('admin'), updateFoodItem)
  .delete(protect, authorize('admin'), deleteFoodItem);

// Admin-only action
router.patch('/:id/toggle-availability', protect, authorize('admin'), toggleAvailability);

module.exports = router;
