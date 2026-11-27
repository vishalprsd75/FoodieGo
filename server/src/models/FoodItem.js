const mongoose = require('mongoose');

const foodItemSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Food item name is required'], trim: true },
  description: { type: String, default: '' },
  price: { type: Number, required: [true, 'Price is required'], min: 0 },
  originalPrice: { type: Number, default: 0 },
  image: { type: String, default: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400' },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodCategory', required: true },
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  isVeg: { type: Boolean, default: true },
  isAvailable: { type: Boolean, default: true },
  isBestseller: { type: Boolean, default: false },
  isRecommended: { type: Boolean, default: false },
  rating: { type: Number, default: 4.0, min: 0, max: 5 },
  totalRatings: { type: Number, default: 0 },
  preparationTime: { type: Number, default: 20 },
  tags: [String],
  spiceLevel: { type: String, enum: ['mild', 'medium', 'hot', 'extra-hot', ''], default: '' },
  servesFor: { type: Number, default: 1 },
  calories: { type: Number, default: 0 }
}, { timestamps: true });

foodItemSchema.index({ restaurant: 1, category: 1 });
foodItemSchema.index({ name: 'text', description: 'text', tags: 'text' });

module.exports = mongoose.model('FoodItem', foodItemSchema);

