const asyncHandler = require('express-async-handler');
const Cart = require('../models/Cart');
const Coupon = require('../models/Coupon');
const FoodItem = require('../models/FoodItem');
const Restaurant = require('../models/Restaurant');

// @desc    Get user's cart
// @route   GET /api/cart
// @access  Private
const getCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id })
    .populate('restaurant', 'name image address deliveryTime')
    .populate('items.foodItem', 'name image price category');

  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  res.status(200).json({
    success: true,
    data: cart,
  });
});

// @desc    Add item to cart
// @route   POST /api/cart
// @access  Private
const addToCart = asyncHandler(async (req, res) => {
  const { foodItemId, quantity = 1 } = req.body;

  const foodItem = await FoodItem.findById(foodItemId);
  if (!foodItem) {
    res.status(404);
    throw new Error('Food item not found');
  }

  if (!foodItem.isAvailable) {
    res.status(400);
    throw new Error('Food item is currently unavailable');
  }

  const restaurant = await Restaurant.findById(foodItem.restaurant);
  if (!restaurant) {
    res.status(404);
    throw new Error('Restaurant not found');
  }

  let cart = await Cart.findOne({ user: req.user._id });

  if (!cart) {
    cart = await Cart.create({ user: req.user._id, items: [] });
  }

  // If cart has items from a different restaurant, clear it
  if (
    cart.restaurant &&
    cart.restaurant.toString() !== restaurant._id.toString() &&
    cart.items.length > 0
  ) {
    cart.items = [];
    cart.couponCode = undefined;
    cart.discount = 0;
  }

  cart.restaurant = restaurant._id;
  cart.deliveryCharge = restaurant.deliveryCharge || 0;

  // Check if item already exists in cart
  const existingItemIndex = cart.items.findIndex(
    (item) => item.foodItem.toString() === foodItemId
  );

  if (existingItemIndex > -1) {
    cart.items[existingItemIndex].quantity += quantity;
    cart.items[existingItemIndex].itemTotal =
      cart.items[existingItemIndex].quantity * cart.items[existingItemIndex].price;
  } else {
    cart.items.push({
      foodItem: foodItemId,
      quantity,
      price: foodItem.price,
      itemTotal: foodItem.price * quantity,
    });
  }

  cart.calculateTotals();
  await cart.save();

  cart = await Cart.findById(cart._id)
    .populate('restaurant', 'name image address deliveryTime')
    .populate('items.foodItem', 'name image price category');

  res.status(200).json({
    success: true,
    data: cart,
  });
});

// @desc    Update cart item quantity
// @route   PUT /api/cart/item/:itemId
// @access  Private
const updateCartItem = asyncHandler(async (req, res) => {
  const { quantity } = req.body;
  const { itemId } = req.params;

  if (!quantity || quantity < 1) {
    res.status(400);
    throw new Error('Quantity must be at least 1');
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  const itemIndex = cart.items.findIndex(
    (item) => item._id.toString() === itemId
  );

  if (itemIndex === -1) {
    res.status(404);
    throw new Error('Item not found in cart');
  }

  cart.items[itemIndex].quantity = quantity;
  cart.items[itemIndex].itemTotal = cart.items[itemIndex].price * quantity;

  cart.calculateTotals();
  await cart.save();

  cart = await Cart.findById(cart._id)
    .populate('restaurant', 'name image address deliveryTime')
    .populate('items.foodItem', 'name image price category');

  res.status(200).json({
    success: true,
    data: cart,
  });
});

// @desc    Remove item from cart
// @route   DELETE /api/cart/item/:itemId
// @access  Private
const removeFromCart = asyncHandler(async (req, res) => {
  const { itemId } = req.params;

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    res.status(404);
    throw new Error('Cart not found');
  }

  const itemIndex = cart.items.findIndex(
    (item) => item._id.toString() === itemId
  );

  if (itemIndex === -1) {
    res.status(404);
    throw new Error('Item not found in cart');
  }

  cart.items.splice(itemIndex, 1);

  // Reset restaurant if cart is empty
  if (cart.items.length === 0) {
    cart.restaurant = undefined;
    cart.couponCode = undefined;
    cart.discount = 0;
  }

  cart.calculateTotals();
  await cart.save();

  cart = await Cart.findById(cart._id)
    .populate('restaurant', 'name image address deliveryTime')
    .populate('items.foodItem', 'name image price category');

  res.status(200).json({
    success: true,
    data: cart,
  });
});

// @desc    Clear entire cart
// @route   DELETE /api/cart
// @access  Private
const clearCart = asyncHandler(async (req, res) => {
  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart) {
    cart = await Cart.create({
      user: req.user._id,
      items: [],
      subtotal: 0,
      deliveryCharge: 0,
      tax: 0,
      discount: 0,
      total: 0,
    });
  } else {
    cart.items = [];
    cart.restaurant = undefined;
    cart.subtotal = 0;
    cart.deliveryCharge = 0;
    cart.tax = 0;
    cart.discount = 0;
    cart.couponCode = undefined;
    cart.total = 0;
    await cart.save();
  }

  res.status(200).json({
    success: true,
    data: cart,
  });
});

// @desc    Apply coupon code to cart
// @route   POST /api/cart/coupon
// @access  Private
const applyCoupon = asyncHandler(async (req, res) => {
  const couponCode = req.body.couponCode || req.body.code;

  if (!couponCode) {
    res.status(400);
    throw new Error('Please provide a coupon code');
  }

  let cart = await Cart.findOne({ user: req.user._id });
  if (!cart || cart.items.length === 0) {
    res.status(400);
    throw new Error('Cart is empty');
  }

  const coupon = await Coupon.findOne({
    code: couponCode.toUpperCase(),
    isActive: true,
  });

  if (!coupon) {
    res.status(404);
    throw new Error('Invalid or inactive coupon code');
  }

  // Check expiry
  if (coupon.expiryDate && new Date(coupon.expiryDate) < new Date()) {
    res.status(400);
    throw new Error('Coupon has expired');
  }

  // Check usage limit
  if (coupon.usageLimit && coupon.usedCount >= coupon.usageLimit) {
    res.status(400);
    throw new Error('Coupon usage limit has been reached');
  }

  // Check minimum order
  if (coupon.minOrder && cart.subtotal < coupon.minOrder) {
    res.status(400);
    throw new Error(
      `Minimum order amount of ₹${coupon.minOrder} is required to use this coupon`
    );
  }

  // Calculate discount
  let discount = 0;
  if (coupon.discountType === 'percentage') {
    discount = (cart.subtotal * coupon.discountValue) / 100;
    if (coupon.maxDiscount && discount > coupon.maxDiscount) {
      discount = coupon.maxDiscount;
    }
  } else if (coupon.discountType === 'fixed') {
    discount = coupon.discountValue;
  }

  // Discount cannot exceed subtotal
  if (discount > cart.subtotal) {
    discount = cart.subtotal;
  }

  cart.couponCode = coupon.code;
  cart.discount = discount;

  cart.calculateTotals();
  await cart.save();

  // Increment coupon used count
  coupon.usedCount += 1;
  await coupon.save();

  cart = await Cart.findById(cart._id)
    .populate('restaurant', 'name image address deliveryTime')
    .populate('items.foodItem', 'name image price category');

  res.status(200).json({
    success: true,
    message: `Coupon applied! You saved ₹${discount.toFixed(2)}`,
    data: cart,
  });
});

module.exports = {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
  applyCoupon,
};
