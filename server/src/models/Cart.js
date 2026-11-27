const mongoose = require('mongoose');

const cartItemSchema = new mongoose.Schema({
  foodItem: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodItem', required: true },
  quantity: { type: Number, required: true, min: 1, default: 1 },
  price: { type: Number, required: true },
  itemTotal: { type: Number, required: true }
}, { _id: true });

const cartSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' },
  items: [cartItemSchema],
  subtotal: { type: Number, default: 0 },
  deliveryCharge: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  couponCode: { type: String, default: '' },
  total: { type: Number, default: 0 }
}, { timestamps: true });

cartSchema.methods.calculateTotals = function() {
  this.subtotal = this.items.reduce((sum, item) => sum + item.itemTotal, 0);
  this.tax = Math.round(this.subtotal * 0.05 * 100) / 100; // 5% GST
  this.total = this.subtotal + this.deliveryCharge + this.tax - this.discount;
  if (this.total < 0) this.total = 0;
};

module.exports = mongoose.model('Cart', cartSchema);

