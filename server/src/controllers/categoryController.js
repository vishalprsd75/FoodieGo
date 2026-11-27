const asyncHandler = require('../middleware/asyncHandler');
const FoodCategory = require('../models/FoodCategory');

// @desc    Get all categories sorted by sortOrder
// @route   GET /api/categories
// @access  Public
const getAllCategories = asyncHandler(async (req, res) => {
  const query = {};

  // Only show active categories to non-admin users
  if (!req.user || req.user.role !== 'admin') {
    query.isActive = true;
  }

  const categories = await FoodCategory.find(query).sort({ sortOrder: 1 });

  res.status(200).json({
    success: true,
    count: categories.length,
    data: categories,
  });
});

// @desc    Get single category by ID
// @route   GET /api/categories/:id
// @access  Public
const getCategory = asyncHandler(async (req, res) => {
  const category = await FoodCategory.findById(req.params.id);

  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  res.status(200).json({
    success: true,
    data: category,
  });
});

// @desc    Create a new category
// @route   POST /api/categories
// @access  Private/Admin
const createCategory = asyncHandler(async (req, res) => {
  // Check for duplicate name
  const existingCategory = await FoodCategory.findOne({
    name: { $regex: new RegExp(`^${req.body.name}$`, 'i') },
  });

  if (existingCategory) {
    res.status(400);
    throw new Error('A category with this name already exists');
  }

  const category = await FoodCategory.create(req.body);

  res.status(201).json({
    success: true,
    data: category,
  });
});

// @desc    Update a category
// @route   PUT /api/categories/:id
// @access  Private/Admin
const updateCategory = asyncHandler(async (req, res) => {
  let category = await FoodCategory.findById(req.params.id);

  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  // If updating name, check for duplicates (exclude current category)
  if (req.body.name) {
    const existingCategory = await FoodCategory.findOne({
      name: { $regex: new RegExp(`^${req.body.name}$`, 'i') },
      _id: { $ne: req.params.id },
    });

    if (existingCategory) {
      res.status(400);
      throw new Error('A category with this name already exists');
    }
  }

  category = await FoodCategory.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true,
  });

  res.status(200).json({
    success: true,
    data: category,
  });
});

// @desc    Delete a category
// @route   DELETE /api/categories/:id
// @access  Private/Admin
const deleteCategory = asyncHandler(async (req, res) => {
  const category = await FoodCategory.findById(req.params.id);

  if (!category) {
    res.status(404);
    throw new Error('Category not found');
  }

  // Soft delete by setting isActive to false
  category.isActive = false;
  await category.save();

  res.status(200).json({
    success: true,
    message: 'Category has been deactivated',
    data: category,
  });
});

module.exports = {
  getAllCategories,
  getCategory,
  createCategory,
  updateCategory,
  deleteCategory,
};
