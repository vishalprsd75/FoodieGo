const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const userSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Name is required'], trim: true },
  email: {
    type: String, required: [true, 'Email is required'],
    unique: true, lowercase: true, trim: true,
    match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email']
  },
  password: { type: String, required: [true, 'Password is required'], minlength: 6, select: false },
  phone: { type: String, trim: true },
  avatar: { type: String, default: '' },
  role: { type: String, enum: ['customer', 'delivery', 'admin'], default: 'customer' },
  isActive: { type: Boolean, default: true },
  addresses: [{
    label: { type: String, default: 'Home' },
    fullAddress: { type: String, required: true },
    landmark: String,
    city: String,
    state: String,
    pincode: String,
    isDefault: { type: Boolean, default: false },
    lat: Number,
    lng: Number
  }],
  favouriteRestaurants: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Restaurant' }],
  // Delivery partner fields
  vehicleType: { type: String, enum: ['bike', 'scooter', 'bicycle', 'car', ''], default: '' },
  vehicleNumber: { type: String, default: '' },
  isAvailable: { type: Boolean, default: false },
  currentLocation: { lat: Number, lng: Number },
  totalEarnings: { type: Number, default: 0 },
  totalDeliveries: { type: Number, default: 0 }
}, { timestamps: true });

userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

userSchema.methods.matchPassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

userSchema.methods.getSignedJwtToken = function() {
  return jwt.sign({ id: this._id, role: this.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE
  });
};

module.exports = mongoose.model('User', userSchema);

