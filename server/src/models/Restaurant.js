const mongoose = require('mongoose');

const restaurantSchema = new mongoose.Schema({
  name: { type: String, required: [true, 'Restaurant name is required'], trim: true },
  slug: { type: String, unique: true, lowercase: true },
  description: { type: String, default: '' },
  cuisine: [{ type: String }],
  image: { type: String, default: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800' },
  logo: { type: String, default: 'https://images.unsplash.com/photo-1567521464027-f127ff144326?w=200' },
  address: {
    street: String,
    area: String,
    city: { type: String, default: 'Mumbai' },
    state: { type: String, default: 'Maharashtra' },
    pincode: String,
    lat: { type: Number, default: 19.076 },
    lng: { type: Number, default: 72.8777 }
  },
  phone: { type: String, default: '' },
  email: { type: String, default: '' },
  rating: { type: Number, default: 4.0, min: 0, max: 5 },
  totalRatings: { type: Number, default: 0 },
  totalReviews: { type: Number, default: 0 },
  deliveryTime: { type: Number, default: 30 },  // in minutes
  deliveryCharge: { type: Number, default: 40 },
  minOrder: { type: Number, default: 149 },
  commission: { type: Number, default: 15 },  // percentage
  isActive: { type: Boolean, default: true },
  isVeg: { type: Boolean, default: false },
  openingTime: { type: String, default: '09:00' },
  closingTime: { type: String, default: '23:00' },
  tags: [String],
  offers: [{
    title: String,
    description: String,
    discountPercent: Number,
    maxDiscount: Number,
    minOrder: Number,
    code: String,
    isActive: { type: Boolean, default: true }
  }]
}, { timestamps: true });

restaurantSchema.pre('save', function(next) {
  if (!this.slug || this.isModified('name')) {
    this.slug = this.name.toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') + '-' + Date.now().toString(36);
  }
  next();
});

module.exports = mongoose.model('Restaurant', restaurantSchema);

