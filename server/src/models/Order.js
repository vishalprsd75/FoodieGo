const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  orderNumber: { type: String, unique: true },
  user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  restaurant: { type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant', required: true },
  items: [{
    foodItem: { type: mongoose.Schema.Types.ObjectId, ref: 'FoodItem' },
    name: String,
    price: Number,
    quantity: Number,
    itemTotal: Number,
    isVeg: Boolean,
    image: String
  }],
  deliveryAddress: {
    label: String,
    fullAddress: String,
    landmark: String,
    city: String,
    pincode: String,
    lat: Number,
    lng: Number
  },
  deliveryPartner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
  status: {
    type: String,
    enum: ['placed', 'confirmed', 'preparing', 'ready', 'assigned', 'pickedup', 'out_for_delivery', 'delivered', 'cancelled'],
    default: 'placed'
  },
  statusHistory: [{
    status: String,
    timestamp: { type: Date, default: Date.now },
    note: String
  }],
  paymentMethod: { type: String, enum: ['cod', 'online'], default: 'cod' },
  paymentStatus: { type: String, enum: ['pending', 'paid', 'refunded', 'failed'], default: 'pending' },
  subtotal: { type: Number, required: true },
  deliveryCharge: { type: Number, default: 0 },
  tax: { type: Number, default: 0 },
  discount: { type: Number, default: 0 },
  couponCode: { type: String, default: '' },
  total: { type: Number, required: true },
  estimatedDeliveryTime: { type: Number, default: 30 },
  specialInstructions: { type: String, default: '' },
  deliveryDistance: { type: Number, default: 3.5 },
  deliveryEarnings: { type: Number, default: 50 },
  rating: { type: Number, default: 0 },
  review: { type: String, default: '' },
  cancelReason: { type: String, default: '' }
}, { timestamps: true });

orderSchema.pre('save', async function(next) {
  if (!this.orderNumber) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderNumber = 'FG' + String(count + 1001).padStart(6, '0');
  }
  next();
});

orderSchema.index({ user: 1, createdAt: -1 });
orderSchema.index({ restaurant: 1, status: 1 });
orderSchema.index({ deliveryPartner: 1, status: 1 });

module.exports = mongoose.model('Order', orderSchema);

