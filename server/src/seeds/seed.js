const mongoose = require('mongoose');
const dotenv = require('dotenv');
const bcrypt = require('bcryptjs');

dotenv.config({ path: require('path').resolve(__dirname, '../../.env') });

const User = require('../models/User');
const Restaurant = require('../models/Restaurant');
const FoodCategory = require('../models/FoodCategory');
const FoodItem = require('../models/FoodItem');
const Order = require('../models/Order');
const Coupon = require('../models/Coupon');
const Review = require('../models/Review');
const Payment = require('../models/Payment');

const seedDB = async () => {
  try {
    const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/foodiego';
    await mongoose.connect(mongoUri);
    console.log('MongoDB connected for seeding...');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Restaurant.deleteMany({}),
      FoodCategory.deleteMany({}),
      FoodItem.deleteMany({}),
      Order.deleteMany({}),
      Coupon.deleteMany({}),
      Review.deleteMany({}),
      Payment.deleteMany({})
    ]);

    console.log('Cleared existing data.');

    // 1. Create Users
    const passwordHash = await bcrypt.hash('password123', 10);
    const adminPasswordHash = await bcrypt.hash('admin123', 10);

    const usersData = [
      // Admin
      {
        name: 'FoodieGo Admin',
        email: 'admin@foodiego.com',
        password: adminPasswordHash,
        phone: '+91 98200 11223',
        role: 'admin',
        isActive: true,
        avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150'
      },
      // Demo Customer
      {
        name: 'Rahul Sharma',
        email: 'customer@foodiego.com',
        password: passwordHash,
        phone: '+91 98765 43210',
        role: 'customer',
        isActive: true,
        avatar: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?w=150',
        addresses: [
          {
            label: 'Home',
            fullAddress: 'Flat 402, Sunrise Heights, Linking Road, Bandra West',
            landmark: 'Near Starbucks',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400050',
            isDefault: true,
            lat: 19.0596,
            lng: 72.8295
          },
          {
            label: 'Work',
            fullAddress: 'TechHub Tower B, 6th Floor, Mindspace, Malad West',
            landmark: 'Opposite Inorbit Mall',
            city: 'Mumbai',
            state: 'Maharashtra',
            pincode: '400064',
            isDefault: false,
            lat: 19.1764,
            lng: 72.8354
          }
        ]
      },
      // Other Customers
      {
        name: 'Priya Patel',
        email: 'priya@foodiego.com',
        password: passwordHash,
        phone: '+91 98765 43211',
        role: 'customer',
        isActive: true,
        addresses: [{ label: 'Home', fullAddress: '12 Green Park, Juhu', city: 'Mumbai', pincode: '400049', isDefault: true }]
      },
      {
        name: 'Amit Verma',
        email: 'amit@foodiego.com',
        password: passwordHash,
        phone: '+91 98765 43212',
        role: 'customer',
        isActive: true,
        addresses: [{ label: 'Home', fullAddress: 'B-304, Palm Springs, Powai', city: 'Mumbai', pincode: '400076', isDefault: true }]
      },
      {
        name: 'Sneha Kulkarni',
        email: 'sneha@foodiego.com',
        password: passwordHash,
        phone: '+91 98765 43213',
        role: 'customer',
        isActive: true,
        addresses: [{ label: 'Home', fullAddress: '501 Sea View Apartments, Worli', city: 'Mumbai', pincode: '400018', isDefault: true }]
      },
      {
        name: 'Rohan Mehra',
        email: 'rohan@foodiego.com',
        password: passwordHash,
        phone: '+91 98765 43214',
        role: 'customer',
        isActive: true,
        addresses: [{ label: 'Home', fullAddress: '22 Blossom Society, Andheri East', city: 'Mumbai', pincode: '400069', isDefault: true }]
      },
      {
        name: 'Ananya Roy',
        email: 'ananya@foodiego.com',
        password: passwordHash,
        phone: '+91 98765 43215',
        role: 'customer',
        isActive: true,
        addresses: [{ label: 'Home', fullAddress: '7th Avenue, Hiranandani Gardens, Powai', city: 'Mumbai', pincode: '400076', isDefault: true }]
      },
      {
        name: 'Vikram Singh',
        email: 'vikram@foodiego.com',
        password: passwordHash,
        phone: '+91 98765 43216',
        role: 'customer',
        isActive: true,
        addresses: [{ label: 'Home', fullAddress: '44 Hill Road, Bandra West', city: 'Mumbai', pincode: '400050', isDefault: true }]
      },
      {
        name: 'Neha Gupta',
        email: 'neha@foodiego.com',
        password: passwordHash,
        phone: '+91 98765 43217',
        role: 'customer',
        isActive: true,
        addresses: [{ label: 'Home', fullAddress: 'Flat 101, Lake Palace, Thane West', city: 'Mumbai', pincode: '400601', isDefault: true }]
      },
      {
        name: 'Karan Malhotra',
        email: 'karan@foodiego.com',
        password: passwordHash,
        phone: '+91 98765 43218',
        role: 'customer',
        isActive: true,
        addresses: [{ label: 'Home', fullAddress: '15 Ocean Crest, Marine Drive', city: 'Mumbai', pincode: '400020', isDefault: true }]
      },
      // Demo Delivery Partner
      {
        name: 'Suresh Kumar',
        email: 'delivery@foodiego.com',
        password: passwordHash,
        phone: '+91 91234 56789',
        role: 'delivery',
        isActive: true,
        isAvailable: true,
        vehicleType: 'bike',
        vehicleNumber: 'MH 02 CK 4589',
        totalEarnings: 8450,
        totalDeliveries: 168,
        avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
        currentLocation: { lat: 19.0600, lng: 72.8300 }
      },
      // Additional Delivery Partners
      {
        name: 'Ramesh Yadav',
        email: 'ramesh.delivery@foodiego.com',
        password: passwordHash,
        phone: '+91 91234 56780',
        role: 'delivery',
        isActive: true,
        isAvailable: true,
        vehicleType: 'scooter',
        vehicleNumber: 'MH 03 DE 2314',
        totalEarnings: 6200,
        totalDeliveries: 124,
        avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150'
      },
      {
        name: 'Deepak Patil',
        email: 'deepak.delivery@foodiego.com',
        password: passwordHash,
        phone: '+91 91234 56781',
        role: 'delivery',
        isActive: true,
        isAvailable: false,
        vehicleType: 'bike',
        vehicleNumber: 'MH 01 BF 9876',
        totalEarnings: 11400,
        totalDeliveries: 230,
        avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150'
      },
      {
        name: 'Imran Shaikh',
        email: 'imran.delivery@foodiego.com',
        password: passwordHash,
        phone: '+91 91234 56782',
        role: 'delivery',
        isActive: true,
        isAvailable: true,
        vehicleType: 'bike',
        vehicleNumber: 'MH 04 GH 5632',
        totalEarnings: 5350,
        totalDeliveries: 98,
        avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150'
      },
      {
        name: 'Ganesh Shinde',
        email: 'ganesh.delivery@foodiego.com',
        password: passwordHash,
        phone: '+91 91234 56783',
        role: 'delivery',
        isActive: true,
        isAvailable: true,
        vehicleType: 'scooter',
        vehicleNumber: 'MH 02 MN 7712',
        totalEarnings: 7890,
        totalDeliveries: 155,
        avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150'
      }
    ];

    const createdUsers = await User.insertMany(usersData);
    console.log(`Created ${createdUsers.length} users.`);

    const demoCustomer = createdUsers.find(u => u.email === 'customer@foodiego.com');
    const demoDelivery = createdUsers.find(u => u.email === 'delivery@foodiego.com');

    // 2. Create Categories
    const categoriesData = [
      {
        name: 'Biryani',
        slug: 'biryani',
        description: 'Authentic royal dum biryanis layered with fragrant basmati and aromatic spices',
        image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=300',
        icon: '🍚',
        sortOrder: 1
      },
      {
        name: 'Pizza',
        slug: 'pizza',
        description: 'Cheesy crust pizzas with rich toppings and artisanal crusts',
        image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=300',
        icon: '🍕',
        sortOrder: 2
      },
      {
        name: 'Burger',
        slug: 'burger',
        description: 'Juicy, flame-grilled burgers loaded with melting cheese and fresh veggies',
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=300',
        icon: '🍔',
        sortOrder: 3
      },
      {
        name: 'North Indian',
        slug: 'north-indian',
        description: 'Rich creamy gravies, buttery naans, and tandoori sizzlers',
        image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=300',
        icon: '🍛',
        sortOrder: 4
      },
      {
        name: 'South Indian',
        slug: 'south-indian',
        description: 'Crispy golden dosas, fluffy idlis, and authentic coconut chutneys',
        image: 'https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?w=300',
        icon: '🥘',
        sortOrder: 5
      },
      {
        name: 'Chinese',
        slug: 'chinese',
        description: 'Wok-tossed noodles, spicy Manchurian, momos and sizzling fried rice',
        image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=300',
        icon: '🥢',
        sortOrder: 6
      },
      {
        name: 'Desserts',
        slug: 'desserts',
        description: 'Mithais, decadent cakes, ice creams and sweet delights',
        image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=300',
        icon: '🍰',
        sortOrder: 7
      },
      {
        name: 'Beverages',
        slug: 'beverages',
        description: 'Refreshing shakes, freshly brewed chai, cold coffees and juices',
        image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=300',
        icon: '🥤',
        sortOrder: 8
      },
      {
        name: 'Fast Food',
        slug: 'fast-food',
        description: 'Quick bites, wraps, loaded fries, chaat, and street favorites',
        image: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=300',
        icon: '🍟',
        sortOrder: 9
      }
    ];

    const createdCategories = await FoodCategory.insertMany(categoriesData);
    console.log(`Created ${createdCategories.length} categories.`);

    const catMap = {};
    createdCategories.forEach(cat => {
      catMap[cat.name] = cat._id;
    });

    // 3. Create Restaurants (11 realistic Indian restaurants)
    const restaurantsData = [
      {
        name: 'Biryani By Kilo',
        slug: 'biryani-by-kilo',
        description: 'Authentic royal handi biryani cooked individually in clay handis with finest long-grain basmati and secret Mughal spices.',
        cuisine: ['Biryani', 'Mughlai', 'North Indian', 'Kebabs'],
        image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=800',
        logo: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?w=200',
        address: { street: 'Shop 4, Hill Road', area: 'Bandra West', city: 'Mumbai', state: 'Maharashtra', pincode: '400050' },
        phone: '+91 98201 22334',
        rating: 4.6,
        totalRatings: 1840,
        totalReviews: 420,
        deliveryTime: 35,
        deliveryCharge: 39,
        minOrder: 199,
        commission: 18,
        isActive: true,
        isVeg: false,
        offers: [
          { title: 'Flat 50% OFF', description: 'Up to ₹100 on orders above ₹199', discountPercent: 50, maxDiscount: 100, minOrder: 199, code: 'WELCOME50' }
        ]
      },
      {
        name: 'Punjab Grill Sizzle',
        slug: 'punjab-grill-sizzle',
        description: 'Grand North Indian dining with royal gravies, butter-laden kulchas, tender tikkas and authentic Amritsari flavors.',
        cuisine: ['North Indian', 'Mughlai', 'Tandoori'],
        image: 'https://images.unsplash.com/photo-1585937421612-70a008356fbe?w=800',
        logo: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=200',
        address: { street: 'Level 2, Phoenix Marketcity', area: 'Kurla West', city: 'Mumbai', state: 'Maharashtra', pincode: '400070' },
        phone: '+91 98202 33445',
        rating: 4.5,
        totalRatings: 2310,
        totalReviews: 530,
        deliveryTime: 40,
        deliveryCharge: 49,
        minOrder: 249,
        commission: 20,
        isActive: true,
        isVeg: false,
        offers: [
          { title: '20% OFF', description: 'Up to ₹150 on orders above ₹499', discountPercent: 20, maxDiscount: 150, minOrder: 499, code: 'FOODIE20' }
        ]
      },
      {
        name: 'La Pinoz Pizza Crust',
        slug: 'la-pinoz-pizza-crust',
        description: 'Giant slice pizzas with generous cheese, freshly made secret Italian herbs sauce and customizable toppings.',
        cuisine: ['Pizza', 'Italian', 'Fast Food', 'Pasta'],
        image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=800',
        logo: 'https://images.unsplash.com/photo-1579758629938-03607ccdbaba?w=200',
        address: { street: 'Ground Floor, Lokhandwala Complex', area: 'Andheri West', city: 'Mumbai', state: 'Maharashtra', pincode: '400053' },
        phone: '+91 98203 44556',
        rating: 4.3,
        totalRatings: 3420,
        totalReviews: 890,
        deliveryTime: 25,
        deliveryCharge: 29,
        minOrder: 149,
        commission: 15,
        isActive: true,
        isVeg: false,
        offers: [
          { title: 'BOGO Offer', description: 'Buy 1 Get 1 on medium and monster pizzas every Wednesday & Friday', discountPercent: 40, maxDiscount: 200, minOrder: 399, code: 'BINGE150' }
        ]
      },
      {
        name: 'The Burger Club',
        slug: 'the-burger-club',
        description: 'Gourmet handcrafted burgers, crispy peri peri crinkle fries, thick oreo shakes and cheesy mozzarella rings.',
        cuisine: ['Burger', 'Fast Food', 'Beverages', 'American'],
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=800',
        logo: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=200',
        address: { street: 'Carter Road Promenade', area: 'Bandra West', city: 'Mumbai', state: 'Maharashtra', pincode: '400052' },
        phone: '+91 98204 55667',
        rating: 4.4,
        totalRatings: 1650,
        totalReviews: 310,
        deliveryTime: 20,
        deliveryCharge: 25,
        minOrder: 129,
        commission: 15,
        isActive: true,
        isVeg: false
      },
      {
        name: 'Dakshin Bhavan Dosas',
        slug: 'dakshin-bhavan-dosas',
        description: 'Traditional pure-vegetarian South Indian breakfast and thalis. Paper-thin ghee roast dosas, sambar and filtered coffee.',
        cuisine: ['South Indian', 'Pure Veg', 'Breakfast', 'Beverages'],
        image: 'https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?w=800',
        logo: 'https://images.unsplash.com/photo-1567521464027-f127ff144326?w=200',
        address: { street: 'Opposite Matunga Station', area: 'Matunga East', city: 'Mumbai', state: 'Maharashtra', pincode: '400019' },
        phone: '+91 98205 66778',
        rating: 4.7,
        totalRatings: 4200,
        totalReviews: 1120,
        deliveryTime: 25,
        deliveryCharge: 19,
        minOrder: 99,
        commission: 12,
        isActive: true,
        isVeg: true,
        offers: [
          { title: 'Free Filter Coffee', description: 'On orders above ₹249', discountPercent: 15, maxDiscount: 50, minOrder: 249, code: 'COFFEE15' }
        ]
      },
      {
        name: 'Mainland Wok China',
        slug: 'mainland-wok-china',
        description: 'Authentic Cantonese and Sichuan specialties, dim sums, sizzling schezwan platters and pan-fried noodles.',
        cuisine: ['Chinese', 'Asian', 'Thai', 'Seafood'],
        image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=800',
        logo: 'https://images.unsplash.com/photo-1544025162-d76694265947?w=200',
        address: { street: 'Shalimar Morya Park, Oshiwara', area: 'Andheri West', city: 'Mumbai', state: 'Maharashtra', pincode: '400053' },
        phone: '+91 98206 77889',
        rating: 4.5,
        totalRatings: 1980,
        totalReviews: 440,
        deliveryTime: 35,
        deliveryCharge: 39,
        minOrder: 299,
        commission: 18,
        isActive: true,
        isVeg: false
      },
      {
        name: 'Sweet Tooth Bakery & Cafe',
        slug: 'sweet-tooth-bakery-and-cafe',
        description: 'Artisanal cheesecakes, Belgian chocolate brownies, freshly baked tarts, macarons and specialty pour-over coffees.',
        cuisine: ['Desserts', 'Bakery', 'Beverages'],
        image: 'https://images.unsplash.com/photo-1551024709-8f23befc6f87?w=800',
        logo: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=200',
        address: { street: 'Chapel Road', area: 'Bandra West', city: 'Mumbai', state: 'Maharashtra', pincode: '400050' },
        phone: '+91 98207 88990',
        rating: 4.8,
        totalRatings: 2890,
        totalReviews: 760,
        deliveryTime: 20,
        deliveryCharge: 29,
        minOrder: 150,
        commission: 16,
        isActive: true,
        isVeg: true
      },
      {
        name: 'Chai & Kebab Junction',
        slug: 'chai-and-kebab-junction',
        description: 'Kadak adrak-elachi cutting chai, bun maska, samosas, and piping hot galouti and seekh kebabs on roomali.',
        cuisine: ['Fast Food', 'Beverages', 'North Indian', 'Street Food'],
        image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=800',
        logo: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=200',
        address: { street: 'Near Shivaji Park', area: 'Dadar West', city: 'Mumbai', state: 'Maharashtra', pincode: '400028' },
        phone: '+91 98208 99001',
        rating: 4.2,
        totalRatings: 3100,
        totalReviews: 610,
        deliveryTime: 20,
        deliveryCharge: 19,
        minOrder: 99,
        commission: 14,
        isActive: true,
        isVeg: false
      },
      {
        name: 'Haldiram Sweets & Namkeen',
        slug: 'haldiram-sweets-and-namkeen',
        description: 'Iconic Indian snacks, chole bhature, pav bhaji, raj kachori, rasgulla and gulab jamun.',
        cuisine: ['North Indian', 'Fast Food', 'Desserts', 'Pure Veg'],
        image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=800',
        logo: 'https://images.unsplash.com/photo-1601050690597-df0568f70950?w=200',
        address: { street: 'Subhash Road', area: 'Vile Parle East', city: 'Mumbai', state: 'Maharashtra', pincode: '400057' },
        phone: '+91 98209 00112',
        rating: 4.3,
        totalRatings: 5400,
        totalReviews: 1450,
        deliveryTime: 30,
        deliveryCharge: 25,
        minOrder: 149,
        commission: 15,
        isActive: true,
        isVeg: true
      },
      {
        name: 'Kolkata Rolls & Bowls',
        slug: 'kolkata-rolls-and-bowls',
        description: 'Crispy laccha paratha egg-chicken kathi rolls, mutton tikka rolls and fragrant spicy rice bowls.',
        cuisine: ['Fast Food', 'North Indian', 'Biryani'],
        image: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=800',
        logo: 'https://images.unsplash.com/photo-1565299585323-38d6b0865b47?w=200',
        address: { street: 'Yari Road', area: 'Versova', city: 'Mumbai', state: 'Maharashtra', pincode: '400061' },
        phone: '+91 98210 11223',
        rating: 4.4,
        totalRatings: 1450,
        totalReviews: 320,
        deliveryTime: 20,
        deliveryCharge: 29,
        minOrder: 119,
        commission: 15,
        isActive: true,
        isVeg: false
      },
      {
        name: 'Tandoor & Curry House',
        slug: 'tandoor-and-curry-house',
        description: 'Smoky chicken tikka, rich dal makhani, kashmiri rogan josh, and garlic butter naans straight from clay tandoor.',
        cuisine: ['North Indian', 'Mughlai'],
        image: 'https://images.unsplash.com/photo-1565557623262-b51c2513a641?w=800',
        logo: 'https://images.unsplash.com/photo-1552566626-52f8b828add9?w=200',
        address: { street: 'Near Hiranandani Hospital', area: 'Powai', city: 'Mumbai', state: 'Maharashtra', pincode: '400076' },
        phone: '+91 98211 22334',
        rating: 4.6,
        totalRatings: 2150,
        totalReviews: 480,
        deliveryTime: 35,
        deliveryCharge: 39,
        minOrder: 249,
        commission: 17,
        isActive: true,
        isVeg: false
      }
    ];

    const createdRestaurants = await Restaurant.insertMany(restaurantsData);
    console.log(`Created ${createdRestaurants.length} restaurants.`);

    const restMap = {};
    createdRestaurants.forEach(r => {
      restMap[r.name] = r._id;
    });

    // 4. Create 45+ Food Items
    const foodItemsData = [
      // Biryani By Kilo
      {
        name: 'Dum Gosht Mutton Biryani (Handi)',
        description: 'Tender baby goat pieces marinated for 12 hours in secret aromatic spices, layered with basmati and sealed in clay handi.',
        price: 549,
        originalPrice: 620,
        image: 'https://images.unsplash.com/photo-1563379091339-03b21ab4a4f8?w=500',
        category: catMap['Biryani'],
        restaurant: restMap['Biryani By Kilo'],
        isVeg: false,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.8,
        totalRatings: 840,
        preparationTime: 25,
        spiceLevel: 'medium',
        servesFor: 2,
        calories: 780
      },
      {
        name: 'Hyderabadi Chicken Dum Biryani',
        description: 'Classic spicy Hyderabadi chicken biryani cooked on slow flame with saffron, mint, and fried onions.',
        price: 399,
        originalPrice: 450,
        image: 'https://images.unsplash.com/photo-1589302168068-964664d93dc0?w=500',
        category: catMap['Biryani'],
        restaurant: restMap['Biryani By Kilo'],
        isVeg: false,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.7,
        totalRatings: 1250,
        preparationTime: 20,
        spiceLevel: 'hot',
        servesFor: 2,
        calories: 690
      },
      {
        name: 'Subz-e-Biryani (Royal Veg)',
        description: 'Garden fresh vegetables, paneer cubes and golden fried potatoes infused with aromatic royal saffron spices.',
        price: 299,
        originalPrice: 350,
        image: 'https://images.unsplash.com/photo-1642821373181-696a54913e93?w=500',
        category: catMap['Biryani'],
        restaurant: restMap['Biryani By Kilo'],
        isVeg: true,
        isAvailable: true,
        isBestseller: false,
        isRecommended: true,
        rating: 4.5,
        totalRatings: 490,
        preparationTime: 20,
        spiceLevel: 'medium',
        servesFor: 2,
        calories: 520
      },
      {
        name: 'Galouti Kebab with Roomali (4 pcs)',
        description: 'Melt-in-mouth smoked minced mutton patties served with ultra-thin roomali roti and mint relish.',
        price: 369,
        originalPrice: 420,
        image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=500',
        category: catMap['Fast Food'],
        restaurant: restMap['Biryani By Kilo'],
        isVeg: false,
        isAvailable: true,
        isBestseller: true,
        isRecommended: false,
        rating: 4.6,
        totalRatings: 380,
        preparationTime: 15,
        spiceLevel: 'mild',
        servesFor: 1,
        calories: 450
      },

      // Punjab Grill Sizzle
      {
        name: 'Butter Chicken Grand Style',
        description: 'Tandoori-roasted shredded chicken simmered in rich creamy tomato, butter and fenugreek makhani gravy.',
        price: 449,
        originalPrice: 499,
        image: 'https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?w=500',
        category: catMap['North Indian'],
        restaurant: restMap['Punjab Grill Sizzle'],
        isVeg: false,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.8,
        totalRatings: 1100,
        preparationTime: 25,
        spiceLevel: 'mild',
        servesFor: 2,
        calories: 640
      },
      {
        name: 'Dal Makhani Bukhara Style',
        description: 'Slow-cooked whole black lentils and kidney beans simmered overnight with farm butter and cream.',
        price: 329,
        originalPrice: 379,
        image: 'https://images.unsplash.com/photo-1546833998-877b37c2e5c6?w=500',
        category: catMap['North Indian'],
        restaurant: restMap['Punjab Grill Sizzle'],
        isVeg: true,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.9,
        totalRatings: 1450,
        preparationTime: 15,
        spiceLevel: 'mild',
        servesFor: 2,
        calories: 480
      },
      {
        name: 'Paneer Tikka Lababdar',
        description: 'Charcoal charred cottage cheese cubes tossed in spicy onion tomato capsicum gravy with grated cheese.',
        price: 369,
        originalPrice: 410,
        image: 'https://images.unsplash.com/photo-1567188040759-fb8a883dc6d8?w=500',
        category: catMap['North Indian'],
        restaurant: restMap['Punjab Grill Sizzle'],
        isVeg: true,
        isAvailable: true,
        isBestseller: false,
        isRecommended: true,
        rating: 4.4,
        totalRatings: 610,
        preparationTime: 20,
        spiceLevel: 'medium',
        servesFor: 2,
        calories: 510
      },
      {
        name: 'Garlic Butter Naan',
        description: 'Fluffy clay oven bread infused with toasted garlic bits, fresh coriander and salted butter.',
        price: 65,
        originalPrice: 80,
        image: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=500',
        category: catMap['North Indian'],
        restaurant: restMap['Punjab Grill Sizzle'],
        isVeg: true,
        isAvailable: true,
        isBestseller: true,
        isRecommended: false,
        rating: 4.7,
        totalRatings: 2100,
        preparationTime: 10,
        spiceLevel: 'mild',
        servesFor: 1,
        calories: 220
      },

      // La Pinoz Pizza Crust
      {
        name: 'Peri Peri Paneer Supreme Pizza',
        description: 'Spicy peri peri marinated paneer, red paprika, golden corn, capsicum and mozzarella cheese.',
        price: 389,
        originalPrice: 449,
        image: 'https://images.unsplash.com/photo-1513104890138-7c749659a591?w=500',
        category: catMap['Pizza'],
        restaurant: restMap['La Pinoz Pizza Crust'],
        isVeg: true,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.6,
        totalRatings: 920,
        preparationTime: 20,
        spiceLevel: 'hot',
        servesFor: 2,
        calories: 680
      },
      {
        name: 'Smoked BBQ Chicken Feast Pizza',
        description: 'Loaded with smoky barbecue grilled chicken chunks, jalapeños, onions and double mozzarella cheese.',
        price: 449,
        originalPrice: 519,
        image: 'https://images.unsplash.com/photo-1565299624946-b28f40a0ae38?w=500',
        category: catMap['Pizza'],
        restaurant: restMap['La Pinoz Pizza Crust'],
        isVeg: false,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.7,
        totalRatings: 1150,
        preparationTime: 20,
        spiceLevel: 'medium',
        servesFor: 2,
        calories: 740
      },
      {
        name: 'Cheesy Garlic Breadsticks',
        description: 'Crispy warm baked bread stuffed with mozzarella and garlic herbs, served with jalapeño cheese dip.',
        price: 169,
        originalPrice: 199,
        image: 'https://images.unsplash.com/photo-1619535860434-ba1d8fa12536?w=500',
        category: catMap['Fast Food'],
        restaurant: restMap['La Pinoz Pizza Crust'],
        isVeg: true,
        isAvailable: true,
        isBestseller: true,
        isRecommended: false,
        rating: 4.5,
        totalRatings: 840,
        preparationTime: 12,
        spiceLevel: 'mild',
        servesFor: 2,
        calories: 380
      },

      // The Burger Club
      {
        name: 'The Ultimate Double Cheese Burger',
        description: 'Twin grilled crispy patties, two slices of sharp cheddar, caramelized onions, gherkins and secret club sauce.',
        price: 249,
        originalPrice: 299,
        image: 'https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=500',
        category: catMap['Burger'],
        restaurant: restMap['The Burger Club'],
        isVeg: false,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.7,
        totalRatings: 940,
        preparationTime: 15,
        spiceLevel: 'medium',
        servesFor: 1,
        calories: 620
      },
      {
        name: 'Crispy Veg Makhani Burger',
        description: 'Golden spiced potato-herb patty topped with makhani gravy mayo, crunchy lettuce, and sliced tomatoes.',
        price: 159,
        originalPrice: 189,
        image: 'https://images.unsplash.com/photo-1550547660-d9450f859349?w=500',
        category: catMap['Burger'],
        restaurant: restMap['The Burger Club'],
        isVeg: true,
        isAvailable: true,
        isBestseller: true,
        isRecommended: false,
        rating: 4.4,
        totalRatings: 730,
        preparationTime: 12,
        spiceLevel: 'medium',
        servesFor: 1,
        calories: 450
      },
      {
        name: 'Peri Peri Crinkle Fries',
        description: 'Crinkle-cut extra crispy golden potato fries dusted generously with zesty African bird’s eye chili peri-peri spice.',
        price: 119,
        originalPrice: 149,
        image: 'https://images.unsplash.com/photo-1576107232684-1279f3908594?w=500',
        category: catMap['Fast Food'],
        restaurant: restMap['The Burger Club'],
        isVeg: true,
        isAvailable: true,
        isBestseller: true,
        isRecommended: false,
        rating: 4.6,
        totalRatings: 1100,
        preparationTime: 10,
        spiceLevel: 'hot',
        servesFor: 1,
        calories: 320
      },
      {
        name: 'Oreo Thick Brownie Shake',
        description: 'Heavy dairy milk blended with crushed oreo cookies, dark fudge brownie chunks and chocolate ganache swirl.',
        price: 179,
        originalPrice: 219,
        image: 'https://images.unsplash.com/photo-1572490122747-3968b75cc699?w=500',
        category: catMap['Beverages'],
        restaurant: restMap['The Burger Club'],
        isVeg: true,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.8,
        totalRatings: 670,
        preparationTime: 8,
        spiceLevel: 'mild',
        servesFor: 1,
        calories: 490
      },

      // Dakshin Bhavan Dosas
      {
        name: 'Mysore Masala Ghee Dosa',
        description: 'Crispy crepe smeared with spicy red garlic chili chutney, filled with tempered potato masala and roasted in pure Desi ghee.',
        price: 179,
        originalPrice: 210,
        image: 'https://images.unsplash.com/photo-1610192244261-3f33de3f55e4?w=500',
        category: catMap['South Indian'],
        restaurant: restMap['Dakshin Bhavan Dosas'],
        isVeg: true,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.9,
        totalRatings: 1890,
        preparationTime: 15,
        spiceLevel: 'medium',
        servesFor: 1,
        calories: 380
      },
      {
        name: 'Steamed Podi Idli (4 pcs)',
        description: 'Pillow-soft steamed rice cakes tossed in hot melted ghee and gunpowder (karam podi) spice mix.',
        price: 139,
        originalPrice: 160,
        image: 'https://images.unsplash.com/photo-1589301760014-d929f3979dbc?w=500',
        category: catMap['South Indian'],
        restaurant: restMap['Dakshin Bhavan Dosas'],
        isVeg: true,
        isAvailable: true,
        isBestseller: true,
        isRecommended: false,
        rating: 4.8,
        totalRatings: 1340,
        preparationTime: 10,
        spiceLevel: 'medium',
        servesFor: 1,
        calories: 260
      },
      {
        name: 'Crispy Medu Vada (2 pcs)',
        description: 'Golden fried lentil fritters with crispy crust and spongy interior, served with hot vegetable sambar and coconut chutney.',
        price: 119,
        originalPrice: 140,
        image: 'https://images.unsplash.com/photo-1626074353765-517a681e40be?w=500',
        category: catMap['South Indian'],
        restaurant: restMap['Dakshin Bhavan Dosas'],
        isVeg: true,
        isAvailable: true,
        isBestseller: false,
        isRecommended: true,
        rating: 4.6,
        totalRatings: 910,
        preparationTime: 10,
        spiceLevel: 'mild',
        servesFor: 1,
        calories: 310
      },
      {
        name: 'Traditional Filter Coffee (Kappi)',
        description: 'Authentic South Indian chicory infused coffee frothed with boiling whole milk, served in traditional brass davara tumbler.',
        price: 79,
        originalPrice: 99,
        image: 'https://images.unsplash.com/photo-1514432324607-a09d9b4aefdd?w=500',
        category: catMap['Beverages'],
        restaurant: restMap['Dakshin Bhavan Dosas'],
        isVeg: true,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.9,
        totalRatings: 2150,
        preparationTime: 5,
        spiceLevel: 'mild',
        servesFor: 1,
        calories: 120
      },

      // Mainland Wok China
      {
        name: 'Chilli Chicken Gravy Sizzler',
        description: 'Crispy batter fried chicken wok-tossed with green chilies, bell peppers, spring onions, dark soy and oyster sauce.',
        price: 369,
        originalPrice: 420,
        image: 'https://images.unsplash.com/photo-1525755662778-989d0524087e?w=500',
        category: catMap['Chinese'],
        restaurant: restMap['Mainland Wok China'],
        isVeg: false,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.7,
        totalRatings: 860,
        preparationTime: 20,
        spiceLevel: 'hot',
        servesFor: 2,
        calories: 540
      },
      {
        name: 'Veg Hakka Noodles',
        description: 'Thin flour noodles wok-fried at high heat with crunchy julienned cabbage, carrots, bell peppers and scallions.',
        price: 249,
        originalPrice: 289,
        image: 'https://images.unsplash.com/photo-1585032226651-759b368d7246?w=500',
        category: catMap['Chinese'],
        restaurant: restMap['Mainland Wok China'],
        isVeg: true,
        isAvailable: true,
        isBestseller: true,
        isRecommended: false,
        rating: 4.5,
        totalRatings: 1120,
        preparationTime: 15,
        spiceLevel: 'mild',
        servesFor: 2,
        calories: 420
      },
      {
        name: 'Steamed Chicken Dimsums (6 pcs)',
        description: 'Delicate translucent wheat wrappers packed with juicy ginger-scallion minced chicken, served with spicy red chili dip.',
        price: 279,
        originalPrice: 319,
        image: 'https://images.unsplash.com/photo-1496116218417-1a781b1c416c?w=500',
        category: catMap['Chinese'],
        restaurant: restMap['Mainland Wok China'],
        isVeg: false,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.8,
        totalRatings: 790,
        preparationTime: 15,
        spiceLevel: 'mild',
        servesFor: 1,
        calories: 280
      },

      // Sweet Tooth Bakery & Cafe
      {
        name: 'New York Baked Cheesecake Slice',
        description: 'Dense and creamy cream cheese batter on a buttery graham cracker crust, topped with fresh blueberry compote.',
        price: 269,
        originalPrice: 320,
        image: 'https://images.unsplash.com/photo-1533134242443-d4fd215305ad?w=500',
        category: catMap['Desserts'],
        restaurant: restMap['Sweet Tooth Bakery & Cafe'],
        isVeg: true,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.9,
        totalRatings: 1240,
        preparationTime: 5,
        spiceLevel: 'mild',
        servesFor: 1,
        calories: 420
      },
      {
        name: 'Warm Belgian Chocolate Fudge Brownie',
        description: 'Decadent 70% dark Belgian chocolate brownie with gooey molten center, drizzled with hot chocolate fudge.',
        price: 189,
        originalPrice: 220,
        image: 'https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500',
        category: catMap['Desserts'],
        restaurant: restMap['Sweet Tooth Bakery & Cafe'],
        isVeg: true,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.8,
        totalRatings: 980,
        preparationTime: 5,
        spiceLevel: 'mild',
        servesFor: 1,
        calories: 390
      },
      {
        name: 'Iced Caramel Macchiato',
        description: 'Bold espresso poured over chilled whole milk and vanilla syrup, capped with thick caramel drizzle.',
        price: 199,
        originalPrice: 240,
        image: 'https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=500',
        category: catMap['Beverages'],
        restaurant: restMap['Sweet Tooth Bakery & Cafe'],
        isVeg: true,
        isAvailable: true,
        isBestseller: false,
        isRecommended: true,
        rating: 4.6,
        totalRatings: 430,
        preparationTime: 5,
        spiceLevel: 'mild',
        servesFor: 1,
        calories: 220
      },

      // Chai & Kebab Junction
      {
        name: 'Kadak Ginger Cardamom Chai (Flask)',
        description: 'Strong Assam CTC tea brewed with freshly pounded ginger roots and green cardamom pods. Serves 4.',
        price: 149,
        originalPrice: 180,
        image: 'https://images.unsplash.com/photo-1544787219-7f47ccb76574?w=500',
        category: catMap['Beverages'],
        restaurant: restMap['Chai & Kebab Junction'],
        isVeg: true,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.7,
        totalRatings: 1840,
        preparationTime: 10,
        spiceLevel: 'mild',
        servesFor: 4,
        calories: 140
      },
      {
        name: 'Irani Bun Maska with Jam',
        description: 'Fresh pillowy sweet bakery bun slathered generously with cold Amul butter and mixed fruit jam.',
        price: 79,
        originalPrice: 99,
        image: 'https://images.unsplash.com/photo-1509440159596-0249088772ff?w=500',
        category: catMap['Fast Food'],
        restaurant: restMap['Chai & Kebab Junction'],
        isVeg: true,
        isAvailable: true,
        isBestseller: true,
        isRecommended: false,
        rating: 4.5,
        totalRatings: 920,
        preparationTime: 5,
        spiceLevel: 'mild',
        servesFor: 1,
        calories: 290
      },
      {
        name: 'Chicken Seekh Kebab (4 pcs)',
        description: 'Juicy minced chicken kebabs blended with mint, coriander and roasted spices, charcoal grilled on skewers.',
        price: 269,
        originalPrice: 310,
        image: 'https://images.unsplash.com/photo-1599488615731-7e5c2823ff28?w=500',
        category: catMap['Fast Food'],
        restaurant: restMap['Chai & Kebab Junction'],
        isVeg: false,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.6,
        totalRatings: 670,
        preparationTime: 15,
        spiceLevel: 'medium',
        servesFor: 1,
        calories: 360
      },

      // Haldiram Sweets & Namkeen
      {
        name: 'Amritsari Chole Bhature (2 Bhature)',
        description: 'Puffy golden fried bhature served with tangy spicy black chickpea curry, pickled onions, and green chili pickle.',
        price: 189,
        originalPrice: 220,
        image: 'https://images.unsplash.com/photo-1626777552726-4a6b54c97e46?w=500',
        category: catMap['North Indian'],
        restaurant: restMap['Haldiram Sweets & Namkeen'],
        isVeg: true,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.7,
        totalRatings: 2450,
        preparationTime: 15,
        spiceLevel: 'medium',
        servesFor: 1,
        calories: 680
      },
      {
        name: 'Special Mumbai Pav Bhaji',
        description: 'Spiced mashed seasonal vegetable curry simmered on tawa with copious butter, served with two soft butter toasted pavs.',
        price: 169,
        originalPrice: 199,
        image: 'https://images.unsplash.com/photo-1606491956689-2ea866880c84?w=500',
        category: catMap['Fast Food'],
        restaurant: restMap['Haldiram Sweets & Namkeen'],
        isVeg: true,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.6,
        totalRatings: 1980,
        preparationTime: 12,
        spiceLevel: 'medium',
        servesFor: 1,
        calories: 520
      },
      {
        name: 'Gulab Jamun (2 pcs Hot)',
        description: 'Soft melt-in-the-mouth fried khoya dumplings soaked in warm fragrant cardamom and rose sugar syrup.',
        price: 79,
        originalPrice: 99,
        image: 'https://images.unsplash.com/photo-1541781774459-bb2af2f05b55?w=500',
        category: catMap['Desserts'],
        restaurant: restMap['Haldiram Sweets & Namkeen'],
        isVeg: true,
        isAvailable: true,
        isBestseller: true,
        isRecommended: false,
        rating: 4.8,
        totalRatings: 1600,
        preparationTime: 5,
        spiceLevel: 'mild',
        servesFor: 1,
        calories: 280
      },

      // Kolkata Rolls & Bowls
      {
        name: 'Double Chicken Double Egg Roll',
        description: 'Crispy flaky paratha wrapped with two pan-fried eggs, tandoori spiced chicken cubes, sliced onions and mustard kasundi.',
        price: 189,
        originalPrice: 220,
        image: 'https://images.unsplash.com/photo-1626700051175-6818013e1d4f?w=500',
        category: catMap['Fast Food'],
        restaurant: restMap['Kolkata Rolls & Bowls'],
        isVeg: false,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.7,
        totalRatings: 1100,
        preparationTime: 12,
        spiceLevel: 'medium',
        servesFor: 1,
        calories: 520
      },
      {
        name: 'Paneer Tikka Roll with Chutney',
        description: 'Smoky grilled paneer cubes, capsicum and mint mayo stuffed inside a golden laccha paratha.',
        price: 149,
        originalPrice: 179,
        image: 'https://images.unsplash.com/photo-1540420773420-3366772f4999?w=500',
        category: catMap['Fast Food'],
        restaurant: restMap['Kolkata Rolls & Bowls'],
        isVeg: true,
        isAvailable: true,
        isBestseller: true,
        isRecommended: false,
        rating: 4.4,
        totalRatings: 690,
        preparationTime: 10,
        spiceLevel: 'medium',
        servesFor: 1,
        calories: 410
      },

      // Tandoor & Curry House
      {
        name: 'Murgh Tandoori (Half)',
        description: 'Chicken bone-in leg and breast marinated in Kashmiri chili, hung curd, mustard oil and char-roasted in tandoor.',
        price: 329,
        originalPrice: 380,
        image: 'https://images.unsplash.com/photo-1610057099443-fde8c4d50f91?w=500',
        category: catMap['North Indian'],
        restaurant: restMap['Tandoor & Curry House'],
        isVeg: false,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.8,
        totalRatings: 1300,
        preparationTime: 20,
        spiceLevel: 'medium',
        servesFor: 2,
        calories: 490
      },
      {
        name: 'Kashmiri Mutton Rogan Josh',
        description: 'Tender braised lamb shanks slow-simmered in gravy flavored with alkanet root (ratanjot) and dried ginger.',
        price: 529,
        originalPrice: 599,
        image: 'https://images.unsplash.com/photo-1545247181-516773cae7be?w=500',
        category: catMap['North Indian'],
        restaurant: restMap['Tandoor & Curry House'],
        isVeg: false,
        isAvailable: true,
        isBestseller: true,
        isRecommended: true,
        rating: 4.7,
        totalRatings: 840,
        preparationTime: 25,
        spiceLevel: 'medium',
        servesFor: 2,
        calories: 650
      }
    ];

    const createdFoodItems = await FoodItem.insertMany(foodItemsData);
    console.log(`Created ${createdFoodItems.length} food items.`);

    // 5. Create Coupons
    const couponsData = [
      {
        code: 'WELCOME50',
        description: '50% OFF on your first food order',
        discountType: 'percentage',
        discountValue: 50,
        maxDiscount: 100,
        minOrder: 199,
        usageLimit: 500,
        usedCount: 42,
        expiryDate: new Date('2028-12-31'),
        isActive: true
      },
      {
        code: 'FOODIE20',
        description: '20% flat discount on delicious food',
        discountType: 'percentage',
        discountValue: 20,
        maxDiscount: 150,
        minOrder: 399,
        usageLimit: 1000,
        usedCount: 189,
        expiryDate: new Date('2028-12-31'),
        isActive: true
      },
      {
        code: 'FESTIVE100',
        description: 'Flat ₹100 OFF on premium orders',
        discountType: 'fixed',
        discountValue: 100,
        maxDiscount: 100,
        minOrder: 499,
        usageLimit: 300,
        usedCount: 77,
        expiryDate: new Date('2028-12-31'),
        isActive: true
      },
      {
        code: 'BINGE150',
        description: 'Flat ₹150 OFF on party orders above ₹799',
        discountType: 'fixed',
        discountValue: 150,
        maxDiscount: 150,
        minOrder: 799,
        usageLimit: 200,
        usedCount: 31,
        expiryDate: new Date('2028-12-31'),
        isActive: true
      }
    ];

    const createdCoupons = await Coupon.insertMany(couponsData);
    console.log(`Created ${createdCoupons.length} coupons.`);

    // 6. Create realistic sample orders in various statuses
    const biryaniItem = createdFoodItems.find(f => f.name.includes('Mutton Biryani'));
    const chickenBiryani = createdFoodItems.find(f => f.name.includes('Hyderabadi Chicken'));
    const pizzaItem = createdFoodItems.find(f => f.name.includes('Peri Peri Paneer'));
    const burgerItem = createdFoodItems.find(f => f.name.includes('Double Cheese Burger'));
    const dosaItem = createdFoodItems.find(f => f.name.includes('Mysore Masala'));
    const butterChicken = createdFoodItems.find(f => f.name.includes('Butter Chicken'));
    const naanItem = createdFoodItems.find(f => f.name.includes('Garlic Butter Naan'));

    const sampleOrders = [
      // 1. Delivered order for demo customer
      {
        orderNumber: 'FG100101',
        user: demoCustomer._id,
        restaurant: restMap['Biryani By Kilo'],
        items: [
          {
            foodItem: biryaniItem._id,
            name: biryaniItem.name,
            price: biryaniItem.price,
            quantity: 1,
            itemTotal: biryaniItem.price,
            isVeg: biryaniItem.isVeg,
            image: biryaniItem.image
          }
        ],
        deliveryAddress: demoCustomer.addresses[0],
        deliveryPartner: demoDelivery._id,
        status: 'delivered',
        statusHistory: [
          { status: 'placed', timestamp: new Date(Date.now() - 3600000 * 2), note: 'Order placed by customer' },
          { status: 'confirmed', timestamp: new Date(Date.now() - 3600000 * 1.8), note: 'Restaurant confirmed order' },
          { status: 'preparing', timestamp: new Date(Date.now() - 3600000 * 1.6), note: 'Kitchen preparing delicious food' },
          { status: 'ready', timestamp: new Date(Date.now() - 3600000 * 1.3), note: 'Food packed and ready' },
          { status: 'assigned', timestamp: new Date(Date.now() - 3600000 * 1.2), note: 'Delivery partner assigned' },
          { status: 'pickedup', timestamp: new Date(Date.now() - 3600000 * 1.0), note: 'Order picked up' },
          { status: 'out_for_delivery', timestamp: new Date(Date.now() - 3600000 * 0.8), note: 'On the way to customer' },
          { status: 'delivered', timestamp: new Date(Date.now() - 3600000 * 0.4), note: 'Delivered at doorstep' }
        ],
        paymentMethod: 'online',
        paymentStatus: 'paid',
        subtotal: 549,
        deliveryCharge: 39,
        tax: 27.45,
        discount: 50,
        couponCode: 'WELCOME50',
        total: 565.45,
        estimatedDeliveryTime: 35,
        deliveryDistance: 3.2,
        deliveryEarnings: 65,
        rating: 5,
        review: 'Best biryani in Mumbai! Still piping hot and tender meat.'
      },
      // 2. Out for delivery (Active order for Demo Delivery Partner!)
      {
        orderNumber: 'FG100102',
        user: demoCustomer._id,
        restaurant: restMap['The Burger Club'],
        items: [
          {
            foodItem: burgerItem._id,
            name: burgerItem.name,
            price: burgerItem.price,
            quantity: 2,
            itemTotal: burgerItem.price * 2,
            isVeg: burgerItem.isVeg,
            image: burgerItem.image
          }
        ],
        deliveryAddress: demoCustomer.addresses[0],
        deliveryPartner: demoDelivery._id,
        status: 'out_for_delivery',
        statusHistory: [
          { status: 'placed', timestamp: new Date(Date.now() - 25 * 60000), note: 'Order placed' },
          { status: 'confirmed', timestamp: new Date(Date.now() - 22 * 60000), note: 'Confirmed by restaurant' },
          { status: 'preparing', timestamp: new Date(Date.now() - 20 * 60000), note: 'Kitchen preparing' },
          { status: 'ready', timestamp: new Date(Date.now() - 12 * 60000), note: 'Food ready for pickup' },
          { status: 'assigned', timestamp: new Date(Date.now() - 10 * 60000), note: 'Assigned to Suresh Kumar' },
          { status: 'pickedup', timestamp: new Date(Date.now() - 6 * 60000), note: 'Picked up from restaurant' },
          { status: 'out_for_delivery', timestamp: new Date(Date.now() - 4 * 60000), note: 'Out for delivery' }
        ],
        paymentMethod: 'cod',
        paymentStatus: 'pending',
        subtotal: 498,
        deliveryCharge: 25,
        tax: 24.9,
        discount: 0,
        total: 547.9,
        estimatedDeliveryTime: 20,
        deliveryDistance: 2.4,
        deliveryEarnings: 45
      },
      // 3. Assigned pending pickup (for Demo Delivery Partner)
      {
        orderNumber: 'FG100103',
        user: createdUsers[2]._id, // Priya
        restaurant: restMap['La Pinoz Pizza Crust'],
        items: [
          {
            foodItem: pizzaItem._id,
            name: pizzaItem.name,
            price: pizzaItem.price,
            quantity: 1,
            itemTotal: pizzaItem.price,
            isVeg: pizzaItem.isVeg,
            image: pizzaItem.image
          }
        ],
        deliveryAddress: {
          label: 'Home',
          fullAddress: '12 Green Park, Juhu, Mumbai',
          city: 'Mumbai',
          pincode: '400049'
        },
        deliveryPartner: demoDelivery._id,
        status: 'assigned',
        statusHistory: [
          { status: 'placed', timestamp: new Date(Date.now() - 15 * 60000), note: 'Order placed' },
          { status: 'confirmed', timestamp: new Date(Date.now() - 12 * 60000), note: 'Confirmed' },
          { status: 'preparing', timestamp: new Date(Date.now() - 10 * 60000), note: 'Baking pizza' },
          { status: 'ready', timestamp: new Date(Date.now() - 3 * 60000), note: 'Pizza boxed and ready' },
          { status: 'assigned', timestamp: new Date(Date.now() - 1 * 60000), note: 'Assigned to Suresh Kumar' }
        ],
        paymentMethod: 'online',
        paymentStatus: 'paid',
        subtotal: 389,
        deliveryCharge: 29,
        tax: 19.45,
        discount: 50,
        total: 387.45,
        estimatedDeliveryTime: 25,
        deliveryDistance: 3.1,
        deliveryEarnings: 55
      },
      // 4. Placed order waiting for admin/restaurant processing
      {
        orderNumber: 'FG100104',
        user: createdUsers[3]._id, // Amit
        restaurant: restMap['Punjab Grill Sizzle'],
        items: [
          {
            foodItem: butterChicken._id,
            name: butterChicken.name,
            price: butterChicken.price,
            quantity: 1,
            itemTotal: butterChicken.price,
            isVeg: butterChicken.isVeg,
            image: butterChicken.image
          },
          {
            foodItem: naanItem._id,
            name: naanItem.name,
            price: naanItem.price,
            quantity: 3,
            itemTotal: naanItem.price * 3,
            isVeg: naanItem.isVeg,
            image: naanItem.image
          }
        ],
        deliveryAddress: {
          label: 'Home',
          fullAddress: 'B-304, Palm Springs, Powai, Mumbai',
          city: 'Mumbai',
          pincode: '400076'
        },
        deliveryPartner: null,
        status: 'placed',
        statusHistory: [
          { status: 'placed', timestamp: new Date(Date.now() - 5 * 60000), note: 'Order placed by customer' }
        ],
        paymentMethod: 'online',
        paymentStatus: 'paid',
        subtotal: 644,
        deliveryCharge: 49,
        tax: 32.2,
        discount: 100,
        couponCode: 'FESTIVE100',
        total: 625.2,
        estimatedDeliveryTime: 40,
        deliveryDistance: 4.8,
        deliveryEarnings: 75
      },
      // 5. Preparing order
      {
        orderNumber: 'FG100105',
        user: createdUsers[4]._id, // Sneha
        restaurant: restMap['Dakshin Bhavan Dosas'],
        items: [
          {
            foodItem: dosaItem._id,
            name: dosaItem.name,
            price: dosaItem.price,
            quantity: 2,
            itemTotal: dosaItem.price * 2,
            isVeg: dosaItem.isVeg,
            image: dosaItem.image
          }
        ],
        deliveryAddress: {
          label: 'Home',
          fullAddress: '501 Sea View Apartments, Worli, Mumbai',
          city: 'Mumbai',
          pincode: '400018'
        },
        deliveryPartner: null,
        status: 'preparing',
        statusHistory: [
          { status: 'placed', timestamp: new Date(Date.now() - 18 * 60000), note: 'Order placed' },
          { status: 'confirmed', timestamp: new Date(Date.now() - 15 * 60000), note: 'Accepted' },
          { status: 'preparing', timestamp: new Date(Date.now() - 10 * 60000), note: 'Food being prepared' }
        ],
        paymentMethod: 'cod',
        paymentStatus: 'pending',
        subtotal: 358,
        deliveryCharge: 19,
        tax: 17.9,
        discount: 0,
        total: 394.9,
        estimatedDeliveryTime: 25,
        deliveryDistance: 2.1,
        deliveryEarnings: 40
      }
    ];

    const createdOrders = await Order.insertMany(sampleOrders);
    console.log(`Created ${createdOrders.length} sample orders.`);

    // 7. Create Payment records for paid orders
    const paymentsData = createdOrders.map(order => ({
      order: order._id,
      user: order.user,
      amount: order.total,
      method: order.paymentMethod,
      status: order.paymentStatus === 'paid' ? 'completed' : 'pending',
      transactionId: order.paymentStatus === 'paid' ? 'TXN_' + Math.floor(1000000000 + Math.random() * 9000000000) : '',
      paidAt: order.paymentStatus === 'paid' ? new Date() : null
    }));

    await Payment.insertMany(paymentsData);
    console.log(`Created ${paymentsData.length} payment records.`);

    // 8. Create Reviews
    const reviewsData = [
      {
        user: demoCustomer._id,
        restaurant: restMap['Biryani By Kilo'],
        order: createdOrders[0]._id,
        rating: 5,
        comment: 'Best biryani in Mumbai! Still piping hot and tender meat. Royal taste and authentic aroma.',
        isActive: true
      },
      {
        user: createdUsers[2]._id,
        restaurant: restMap['Dakshin Bhavan Dosas'],
        rating: 5,
        comment: 'The Mysore Masala Ghee Dosa was exceptionally crisp and filter coffee is heavenly!',
        isActive: true
      },
      {
        user: createdUsers[3]._id,
        restaurant: restMap['The Burger Club'],
        rating: 4,
        comment: 'Juicy patties and crinkle peri-peri fries are top notch. Very fast delivery.',
        isActive: true
      }
    ];

    await Review.insertMany(reviewsData);
    console.log(`Created ${reviewsData.length} reviews.`);

    console.log('\n========================================');
    console.log('🎉 SEEDING COMPLETED SUCCESSFULLY!');
    console.log('========================================');
    console.log('Demo Accounts:');
    console.log('1. Customer: customer@foodiego.com / password123');
    console.log('2. Delivery Partner: delivery@foodiego.com / password123');
    console.log('3. Admin: admin@foodiego.com / admin123');
    console.log('========================================\n');

    process.exit(0);
  } catch (err) {
    console.error('Seeding error:', err);
    process.exit(1);
  }
};

seedDB();
