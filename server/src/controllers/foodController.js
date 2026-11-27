const asyncHandler = require('../middleware/asyncHandler');
const FoodItem = require('../models/FoodItem');
const FoodCategory = require('../models/FoodCategory');

// @desc    Get all food items with filtering, pagination, search & sort
// @route   GET /api/foods
// @access  Public
const getAllFoodItems = asyncHandler(async (req, res) => {
  const {
    category,
    restaurant,
    isVeg,
    minPrice,
    maxPrice,
    search,
    sort,
    page = 1,
    limit = 12,
  } = req.query;

  const query = {};

  // Filter by category
  if (category) {
    query.category = category;
  }

  // Filter by restaurant
  if (restaurant) {
    query.restaurant = restaurant;
  }

  // Filter by veg/non-veg
  if (isVeg !== undefined) {
    query.isVeg = isVeg === 'true';
  }

  // Filter by price range
  if (minPrice || maxPrice) {
    query.price = {};
    if (minPrice) query.price.$gte = Number(minPrice);
    if (maxPrice) query.price.$lte = Number(maxPrice);
  }

  // Text search on name, description, tags
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { description: { $regex: search, $options: 'i' } },
      { tags: { $in: [new RegExp(search, 'i')] } },
    ];
  }

  // Only show available items to non-admin users
  if (!req.user || req.user.role !== 'admin') {
    query.isAvailable = true;
  }

  // Sorting
  let sortOption = { createdAt: -1 };
  if (sort) {
    switch (sort) {
      case 'price_asc':
        sortOption = { price: 1 };
        break;
      case 'price_desc':
        sortOption = { price: -1 };
        break;
      case 'rating':
        sortOption = { rating: -1 };
        break;
      case 'name_asc':
        sortOption = { name: 1 };
        break;
      case 'name_desc':
        sortOption = { name: -1 };
        break;
      case 'newest':
        sortOption = { createdAt: -1 };
        break;
      case 'popular':
        sortOption = { totalRatings: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }
  }

  const pageNum = Number(page);
  const limitNum = Number(limit);
  const skip = (pageNum - 1) * limitNum;

  const [foodItems, total] = await Promise.all([
    FoodItem.find(query)
      .populate('category', 'name slug icon')
      .populate('restaurant', 'name image rating')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum),
    FoodItem.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    count: foodItems.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    data: foodItems,
  });
});

// @desc    Get single food item by ID
// @route   GET /api/foods/:id
// @access  Public
const getFoodItem = asyncHandler(async (req, res) => {
  const foodItem = await FoodItem.findById(req.params.id)
    .populate('category')
    .populate('restaurant');

  if (!foodItem) {
    res.status(404);
    throw new Error('Food item not found');
  }

  res.status(200).json({
    success: true,
    data: foodItem,
  });
});

// @desc    Create a new food item
// @route   POST /api/foods
// @access  Private/Admin
const createFoodItem = asyncHandler(async (req, res) => {
  // Validate that the category exists
  const category = await FoodCategory.findById(req.body.category);
  if (!category) {
    res.status(400);
    throw new Error('Invalid category');
  }

  const foodItem = await FoodItem.create(req.body);

  res.status(201).json({
    success: true,
    data: foodItem,
  });
});

// @desc    Update a food item
// @route   PUT /api/foods/:id
// @access  Private/Admin
const updateFoodItem = asyncHandler(async (req, res) => {
  let foodItem = await FoodItem.findById(req.params.id);

  if (!foodItem) {
    res.status(404);
    throw new Error('Food item not found');
  }

  // If updating category, validate it exists
  if (req.body.category) {
    const category = await FoodCategory.findById(req.body.category);
    if (!category) {
      res.status(400);
      throw new Error('Invalid category');
    }
  }

  foodItem = await FoodItem.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  })
    .populate('category', 'name slug icon')
    .populate('restaurant', 'name image rating');

  res.status(200).json({
    success: true,
    data: foodItem,
  });
});

// @desc    Delete a food item (soft delete - set isAvailable to false)
// @route   DELETE /api/foods/:id
// @access  Private/Admin
const deleteFoodItem = asyncHandler(async (req, res) => {
  const foodItem = await FoodItem.findById(req.params.id);

  if (!foodItem) {
    res.status(404);
    throw new Error('Food item not found');
  }

  foodItem.isAvailable = false;
  await foodItem.save();

  res.status(200).json({
    success: true,
    message: 'Food item has been deactivated',
    data: foodItem,
  });
});

// @desc    Toggle food item availability
// @route   PATCH /api/foods/:id/toggle-availability
// @access  Private/Admin
const toggleAvailability = asyncHandler(async (req, res) => {
  const foodItem = await FoodItem.findById(req.params.id);

  if (!foodItem) {
    res.status(404);
    throw new Error('Food item not found');
  }

  foodItem.isAvailable = !foodItem.isAvailable;
  await foodItem.save();

  res.status(200).json({
    success: true,
    message: `Food item is now ${foodItem.isAvailable ? 'available' : 'unavailable'}`,
    data: foodItem,
  });
});

// @desc    Get bestseller food items
// @route   GET /api/foods/bestsellers
// @access  Public
const getBestsellers = asyncHandler(async (req, res) => {
  const foodItems = await FoodItem.find({
    isBestseller: true,
    isAvailable: true,
  })
    .populate('category', 'name slug icon')
    .populate('restaurant', 'name image rating')
    .sort({ rating: -1 })
    .limit(12);

  res.status(200).json({
    success: true,
    count: foodItems.length,
    data: foodItems,
  });
});

// @desc    Get recommended food items
// @route   GET /api/foods/recommended
// @access  Public
const getRecommended = asyncHandler(async (req, res) => {
  const foodItems = await FoodItem.find({
    isRecommended: true,
    isAvailable: true,
  })
    .populate('category', 'name slug icon')
    .populate('restaurant', 'name image rating')
    .sort({ rating: -1 })
    .limit(12);

  res.status(200).json({
    success: true,
    count: foodItems.length,
    data: foodItems,
  });
});

// @desc    Search food items by text
// @route   GET /api/foods/search
// @access  Public
const searchFood = asyncHandler(async (req, res) => {
  const { q, page = 1, limit = 12 } = req.query;

  if (!q) {
    res.status(400);
    throw new Error('Please provide a search query');
  }

  const query = {
    isAvailable: true,
    $or: [
      { name: { $regex: q, $options: 'i' } },
      { description: { $regex: q, $options: 'i' } },
      { tags: { $in: [new RegExp(q, 'i')] } },
    ],
  };

  const pageNum = Number(page);
  const limitNum = Number(limit);
  const skip = (pageNum - 1) * limitNum;

  const [foodItems, total] = await Promise.all([
    FoodItem.find(query)
      .populate('category', 'name slug icon')
      .populate('restaurant', 'name image rating')
      .sort({ rating: -1, name: 1 })
      .skip(skip)
      .limit(limitNum),
    FoodItem.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    count: foodItems.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    data: foodItems,
  });
});

// @desc    Get food items by category ID
// @route   GET /api/foods/category/:categoryId
// @access  Public
const getFoodsByCategory = asyncHandler(async (req, res) => {
  const { page = 1, limit = 12, sort } = req.query;

  const category = await FoodCategory.findById(req.params.categoryId);
  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  let sortOption = { createdAt: -1 };
  if (sort) {
    switch (sort) {
      case 'price_asc':
        sortOption = { price: 1 };
        break;
      case 'price_desc':
        sortOption = { price: -1 };
        break;
      case 'rating':
        sortOption = { rating: -1 };
        break;
      default:
        sortOption = { createdAt: -1 };
    }
  }

  const pageNum = Number(page);
  const limitNum = Number(limit);
  const skip = (pageNum - 1) * limitNum;

  const query = {
    category: req.params.categoryId,
    isAvailable: true,
  };

  const [foodItems, total] = await Promise.all([
    FoodItem.find(query)
      .populate('category', 'name slug icon')
      .populate('restaurant', 'name image rating')
      .sort(sortOption)
      .skip(skip)
      .limit(limitNum),
    FoodItem.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    category: category.name,
    count: foodItems.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    data: foodItems,
  });
});

module.exports = {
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
};
