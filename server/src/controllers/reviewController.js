const asyncHandler = require('express-async-handler');
const Review = require('../models/Review');
const Order = require('../models/Order');

// @desc    Get reviews for a restaurant
// @route   GET /api/reviews/restaurant/:restaurantId
// @access  Public
const getRestaurantReviews = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const query = {
    restaurant: req.params.restaurantId,
    isActive: true,
  };

  if (req.query.rating) {
    query.rating = parseInt(req.query.rating, 10);
  }

  const [reviews, total] = await Promise.all([
    Review.find(query)
      .populate('user', 'name avatar')
      .populate('order', 'orderNumber')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Review.countDocuments(query),
  ]);

  // Calculate average rating
  const ratingAgg = await Review.aggregate([
    { $match: { restaurant: require('mongoose').Types.ObjectId(req.params.restaurantId), isActive: true } },
    { $group: { _id: null, averageRating: { $avg: '$rating' }, totalReviews: { $sum: 1 } } },
  ]);

  const averageRating = ratingAgg.length > 0 ? Math.round(ratingAgg[0].averageRating * 10) / 10 : 0;
  const totalReviews = ratingAgg.length > 0 ? ratingAgg[0].totalReviews : 0;

  res.status(200).json({
    success: true,
    data: reviews,
    averageRating,
    totalReviews,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// @desc    Create a review
// @route   POST /api/reviews
// @access  Customer
const createReview = asyncHandler(async (req, res) => {
  const { restaurant, order, rating, comment, images } = req.body;

  // Check if order exists and belongs to user
  const existingOrder = await Order.findById(order);

  if (!existingOrder) {
    res.status(404);
    throw new Error('Order not found');
  }

  if (existingOrder.user.toString() !== req.user._id.toString()) {
    res.status(403);
    throw new Error('You can only review your own orders');
  }

  // Check if order is delivered
  if (existingOrder.status !== 'delivered') {
    res.status(400);
    throw new Error('You can only review delivered orders');
  }

  // Check if already reviewed
  const existingReview = await Review.findOne({
    user: req.user._id,
    order,
  });

  if (existingReview) {
    res.status(400);
    throw new Error('You have already reviewed this order');
  }

  const review = await Review.create({
    user: req.user._id,
    restaurant,
    order,
    rating,
    comment,
    images: images || [],
  });

  const populatedReview = await Review.findById(review._id)
    .populate('user', 'name avatar')
    .populate('restaurant', 'name')
    .populate('order', 'orderNumber');

  res.status(201).json({
    success: true,
    data: populatedReview,
  });
});

// @desc    Delete a review
// @route   DELETE /api/reviews/:id
// @access  Admin
const deleteReview = asyncHandler(async (req, res) => {
  const review = await Review.findById(req.params.id);

  if (!review) {
    res.status(404);
    throw new Error('Review not found');
  }

  review.isActive = false;
  await review.save();

  res.status(200).json({
    success: true,
    message: 'Review deleted successfully',
  });
});

// @desc    Get logged in customer's reviews
// @route   GET /api/reviews/me
// @access  Customer
const getMyReviews = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const query = {
    user: req.user._id,
    isActive: true,
  };

  const [reviews, total] = await Promise.all([
    Review.find(query)
      .populate('restaurant', 'name images')
      .populate('order', 'orderNumber totalAmount')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Review.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: reviews,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

module.exports = {
  getRestaurantReviews,
  createReview,
  deleteReview,
  getMyReviews,
};
