const asyncHandler = require('express-async-handler');
const Coupon = require('../models/Coupon');

// @desc    Get all coupons
// @route   GET /api/coupons
// @access  Admin
const getAllCoupons = asyncHandler(async (req, res) => {
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const skip = (page - 1) * limit;

  const query = {};

  if (req.query.search) {
    query.code = { $regex: req.query.search, $options: 'i' };
  }

  if (req.query.isActive !== undefined) {
    query.isActive = req.query.isActive === 'true';
  }

  const [coupons, total] = await Promise.all([
    Coupon.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit),
    Coupon.countDocuments(query),
  ]);

  res.status(200).json({
    success: true,
    data: coupons,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
    },
  });
});

// @desc    Create a coupon
// @route   POST /api/coupons
// @access  Admin
const createCoupon = asyncHandler(async (req, res) => {
  const {
    code,
    description,
    discountType,
    discountValue,
    maxDiscount,
    minOrder,
    usageLimit,
    expiryDate,
  } = req.body;

  // Check if coupon code already exists
  const existingCoupon = await Coupon.findOne({ code: code.toUpperCase() });
  if (existingCoupon) {
    res.status(400);
    throw new Error('Coupon code already exists');
  }

  const coupon = await Coupon.create({
    code: code.toUpperCase(),
    description,
    discountType,
    discountValue,
    maxDiscount,
    minOrder,
    usageLimit,
    expiryDate,
  });

  res.status(201).json({
    success: true,
    data: coupon,
  });
});

// @desc    Update a coupon
// @route   PUT /api/coupons/:id
// @access  Admin
const updateCoupon = asyncHandler(async (req, res) => {
  let coupon = await Coupon.findById(req.params.id);

  if (!coupon) {
    res.status(404);
    throw new Error('Coupon not found');
  }

  // If code is being updated, uppercase it and check for duplicates
  if (req.body.code) {
    req.body.code = req.body.code.toUpperCase();
    const existingCoupon = await Coupon.findOne({
      code: req.body.code,
      _id: { $ne: req.params.id },
    });
    if (existingCoupon) {
      res.status(400);
      throw new Error('Coupon code already exists');
    }
  }

  coupon = await Coupon.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: coupon,
  });
});

// @desc    Delete a coupon (soft delete)
// @route   DELETE /api/coupons/:id
// @access  Admin
const deleteCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);

  if (!coupon) {
    res.status(404);
    throw new Error('Coupon not found');
  }

  coupon.isActive = false;
  await coupon.save();

  res.status(200).json({
    success: true,
    message: 'Coupon deleted successfully',
  });
});

// @desc    Toggle coupon active status
// @route   PATCH /api/coupons/:id/toggle
// @access  Admin
const toggleCoupon = asyncHandler(async (req, res) => {
  const coupon = await Coupon.findById(req.params.id);

  if (!coupon) {
    res.status(404);
    throw new Error('Coupon not found');
  }

  coupon.isActive = !coupon.isActive;
  await coupon.save();

  res.status(200).json({
    success: true,
    data: coupon,
    message: `Coupon ${coupon.isActive ? 'activated' : 'deactivated'} successfully`,
  });
});

// @desc    Validate a coupon for an order
// @route   POST /api/coupons/validate
// @access  Customer
const validateCoupon = asyncHandler(async (req, res) => {
  const { code, orderTotal } = req.body;

  if (!code || orderTotal === undefined) {
    res.status(400);
    throw new Error('Please provide coupon code and order total');
  }

  const coupon = await Coupon.findOne({ code: code.toUpperCase() });

  if (!coupon) {
    res.status(404);
    throw new Error('Invalid coupon code');
  }

  // Check if coupon is active
  if (!coupon.isActive) {
    res.status(400);
    throw new Error('This coupon is no longer active');
  }

  // Check if coupon has expired
  if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
    res.status(400);
    throw new Error('This coupon has expired');
  }

  // Check usage limit
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    res.status(400);
    throw new Error('This coupon has reached its usage limit');
  }

  // Check minimum order amount
  if (coupon.minOrder && orderTotal < coupon.minOrder) {
    res.status(400);
    throw new Error(`Minimum order amount of ₹${coupon.minOrder} is required`);
  }

  // Calculate discount
  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = (orderTotal * coupon.discountValue) / 100;
    if (coupon.maxDiscount && discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }
  } else {
    // fixed discount
    discount = coupon.discountValue;
  }

  // Discount should not exceed order total
  if (discount > orderTotal) {
    discount = orderTotal;
  }

  res.status(200).json({
    success: true,
    data: {
      couponId: coupon._id,
      code: coupon.code,
      discountType: coupon.discountType,
      discountValue: coupon.discountValue,
      discount: Math.round(discount * 100) / 100,
      finalTotal: Math.round((orderTotal - discount) * 100) / 100,
    },
  });
});

module.exports = {
  getAllCoupons,
  createCoupon,
  updateCoupon,
  deleteCoupon,
  toggleCoupon,
  validateCoupon,
};
