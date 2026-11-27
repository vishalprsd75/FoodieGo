const asyncHandler = require('../middleware/asyncHandler');
const Restaurant = require('../models/Restaurant');
const FoodItem = require('../models/FoodItem');
const FoodCategory = require('../models/FoodCategory');

// @desc    Get all restaurants
// @route   GET /api/restaurants
// @access  Public
const getAllRestaurants = asyncHandler(async (req, res) => {
  const {
    page = 1,
    limit = 12,
    search,
    cuisine,
    rating,
    deliveryTime,
    isVeg,
    sort,
  } = req.query;

  const query = { isActive: true };

  // Text search by name or tags
  if (search) {
    query.$or = [
      { name: { $regex: search, $options: 'i' } },
      { tags: { $regex: search, $options: 'i' } },
    ];
  }

  // Filter by cuisine (comma-separated)
  if (cuisine) {
    const cuisines = cuisine.split(',').map((c) => c.trim());
    query.cuisine = { $in: cuisines };
  }

  // Filter by minimum rating
  if (rating) {
    query.rating = { $gte: parseFloat(rating) };
  }

  // Filter by max delivery time (minutes)
  if (deliveryTime) {
    query.deliveryTime = { $lte: parseInt(deliveryTime, 10) };
  }

  // Filter veg-only restaurants
  if (isVeg === 'true') {
    query.isVeg = true;
  }

  // Sort options
  let sortOption = { createdAt: -1 };
  if (sort) {
    switch (sort) {
      case 'rating':
        sortOption = { rating: -1 };
        break;
      case 'deliveryTime':
        sortOption = { deliveryTime: 1 };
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
      default:
        sortOption = { createdAt: -1 };
    }
  }

  const pageNum = parseInt(page, 10);
  const limitNum = parseInt(limit, 10);
  const skip = (pageNum - 1) * limitNum;

  const [restaurants, total] = await Promise.all([
    Restaurant.find(query).sort(sortOption).skip(skip).limit(limitNum),
    Restaurant.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    count: restaurants.length,
    total,
    page: pageNum,
    pages: Math.ceil(total / limitNum),
    data: restaurants,
  });
});

// @desc    Get single restaurant by ID or slug
// @route   GET /api/restaurants/:id
// @access  Public
const getRestaurant = asyncHandler(async (req, res) => {
  const { id } = req.params;

  // Try finding by ID first, then by slug
  let restaurant;
  if (id.match(/^[0-9a-fA-F]{24}$/)) {
    restaurant = await Restaurant.findById(id);
  }

  if (!restaurant) {
    restaurant = await Restaurant.findOne({ slug: id });
  }

  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }

  // Populate menu items for the restaurant
  const menuItems = await FoodItem.find({ restaurant: restaurant._id }).populate(
    'category',
    'name'
  );

  res.status(200).json({
    success: true,
    data: {
      ...restaurant.toObject(),
      menuItems,
    },
  });
});

// @desc    Create a new restaurant
// @route   POST /api/restaurants
// @access  Private/Admin
const createRestaurant = asyncHandler(async (req, res) => {
  const {
    name,
    slug,
    description,
    cuisine,
    image,
    logo,
    address,
    phone,
    email,
    rating,
    totalRatings,
    totalReviews,
    deliveryTime,
    deliveryCharge,
    minOrder,
    commission,
    isActive,
    isVeg,
    openingTime,
    closingTime,
    tags,
    offers,
  } = req.body;

  const restaurant = await Restaurant.create({
    name,
    slug,
    description,
    cuisine,
    image,
    logo,
    address,
    phone,
    email,
    rating,
    totalRatings,
    totalReviews,
    deliveryTime,
    deliveryCharge,
    minOrder,
    commission,
    isActive,
    isVeg,
    openingTime,
    closingTime,
    tags,
    offers,
  });

  res.status(201).json({
    success: true,
    data: restaurant,
  });
});

// @desc    Update a restaurant
// @route   PUT /api/restaurants/:id
// @access  Private/Admin
const updateRestaurant = asyncHandler(async (req, res) => {
  let restaurant = await Restaurant.findById(req.params.id);

  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }

  restaurant = await Restaurant.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: restaurant,
  });
});

// @desc    Delete a restaurant (soft delete — set isActive to false)
// @route   DELETE /api/restaurants/:id
// @access  Private/Admin
const deleteRestaurant = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);

  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }

  restaurant.isActive = false;
  await restaurant.save();

  res.status(200).json({
    success: true,
    message: 'Restaurant deactivated successfully',
    data: restaurant,
  });
});

// @desc    Toggle restaurant active status
// @route   PATCH /api/restaurants/:id/toggle
// @access  Private/Admin
const toggleRestaurantStatus = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);

  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }

  restaurant.isActive = !restaurant.isActive;
  await restaurant.save();

  res.status(200).json({
    success: true,
    message: `Restaurant ${restaurant.isActive ? 'activated' : 'deactivated'} successfully`,
    data: restaurant,
  });
});

// @desc    Get restaurant menu grouped by category
// @route   GET /api/restaurants/:id/menu
// @access  Public
const getRestaurantMenu = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);

  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }

  // Fetch all food items for this restaurant and populate category
  const foodItems = await FoodItem.find({ restaurant: restaurant._id }).populate(
    'category',
    'name'
  );

  // Group items by category
  const menuByCategory = {};
  foodItems.forEach((item) => {
    const categoryName = item.category ? item.category.name : 'Uncategorized';
    if (!menuByCategory[categoryName]) {
      menuByCategory[categoryName] = [];
    }
    menuByCategory[categoryName].push(item);
  });

  // Convert to array format
  const menu = Object.entries(menuByCategory).map(([category, items]) => ({
    category,
    items,
  }));

  res.status(200).json({
    success: true,
    data: {
      restaurant: restaurant.name,
      menu,
    },
  });
});

// @desc    Add an offer to a restaurant
// @route   POST /api/restaurants/:id/offers
// @access  Private/Admin
const addRestaurantOffer = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);

  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }

  restaurant.offers.push(req.body);
  await restaurant.save();

  res.status(201).json({
    success: true,
    message: 'Offer added successfully',
    data: restaurant,
  });
});

// @desc    Remove an offer from a restaurant
// @route   DELETE /api/restaurants/:id/offers/:offerId
// @access  Private/Admin
const removeRestaurantOffer = asyncHandler(async (req, res) => {
  const restaurant = await Restaurant.findById(req.params.id);

  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }

  const offerIndex = restaurant.offers.findIndex(
    (offer) => offer._id.toString() === req.params.offerId
  );

  if (offerIndex === -1) {
    res.status(404);
    throw new Error('Offer not found');
  }

  restaurant.offers.splice(offerIndex, 1);
  await restaurant.save();

  res.status(200).json({
    success: true,
    message: 'Offer removed successfully',
    data: restaurant,
  });
});

// @desc    Get popular restaurants (top rated, limit 10)
// @route   GET /api/restaurants/popular
// @access  Public
const getPopularRestaurants = asyncHandler(async (req, res) => {
  const restaurants = await Restaurant.find({ isActive: true })
    .sort({ rating: -1, totalReviews: -1 })
    .limit(10);

  res.status(200).json({
    success: true,
    count: restaurants.length,
    data: restaurants,
  });
});

// @desc    Get nearby restaurants (demo — returns all active restaurants)
// @route   GET /api/restaurants/nearby
// @access  Public
const getNearbyRestaurants = asyncHandler(async (req, res) => {
  // Demo implementation: returns all active restaurants
  // In production this would use geospatial queries with $near / $geoWithin
  const restaurants = await Restaurant.find({ isActive: true }).sort({ rating: -1 });

  res.status(200).json({
    success: true,
    count: restaurants.length,
    data: restaurants,
  });
});

// @desc    Search restaurants by name or cuisine
// @route   GET /api/restaurants/search
// @access  Public
const searchRestaurants = asyncHandler(async (req, res) => {
  const { q } = req.query;

  if (!q) {
    res.status(400);
    throw new Error('Please provide a search query');
  }

  const restaurants = await Restaurant.find({
    isActive: true,
    $or: [
      { name: { $regex: q, $options: 'i' } },
      { cuisine: { $regex: q, $options: 'i' } },
    ],
  }).sort({ rating: -1 });

  res.status(200).json({
    success: true,
    count: restaurants.length,
    data: restaurants,
  });
});

module.exports = {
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
};
