const dotenv = require('dotenv');
dotenv.config();

// Fail application startup if required production secrets are missing
if (process.env.NODE_ENV === 'production') {
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET === 'default_secret' || process.env.JWT_SECRET.length < 16) {
    console.error('FATAL ERROR: JWT_SECRET environment variable is missing, default, or insecure in production mode. Aborting startup.');
    process.exit(1);
  }
} else if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = 'foodiego_dev_jwt_secret_key_32bytes_min';
}

const express = require('express');
const http = require('http');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const morgan = require('morgan');
const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');
const User = require('./models/User');
const Order = require('./models/Order');

// Connect to MongoDB
connectDB();

// Create Express app and HTTP server
const app = express();
const server = http.createServer(app);

const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

// Set up Socket.IO with CORS
const io = new Server(server, {
  cors: {
    origin: CLIENT_URL,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    credentials: true,
  },
});

// Store io instance on app
app.set('io', io);

// --------------- Middleware ---------------
app.use(cors({
  origin: CLIENT_URL,
  credentials: true,
}));
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use(morgan('dev'));

// Attach io to every request so route handlers can emit events
app.use((req, _res, next) => {
  req.io = app.get('io');
  next();
});

// --------------- Routes ---------------
app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/restaurants', require('./routes/restaurantRoutes'));
app.use('/api/food', require('./routes/foodRoutes'));
app.use('/api/foods', require('./routes/foodRoutes'));
app.use('/api/categories', require('./routes/categoryRoutes'));
app.use('/api/cart', require('./routes/cartRoutes'));
app.use('/api/orders', require('./routes/orderRoutes'));
app.use('/api/delivery', require('./routes/deliveryRoutes'));
app.use('/api/coupons', require('./routes/couponRoutes'));
app.use('/api/reviews', require('./routes/reviewRoutes'));
app.use('/api/admin', require('./routes/adminRoutes'));

// Health check
app.get('/api/health', (_req, res) => {
  res.status(200).json({ success: true, message: 'Server is running' });
});

// Error handler (must be after all routes)
app.use(errorHandler);

// --------------- Socket.IO Authentication & Room Authorization ---------------
io.use(async (socket, next) => {
  try {
    const token =
      socket.handshake.auth?.token ||
      socket.handshake.headers?.authorization?.replace('Bearer ', '');
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (user && user.isActive) {
        socket.user = user;
      }
    }
    next();
  } catch (err) {
    // Proceed as unauthenticated guest; room joins enforce strict RBAC
    next();
  }
});

io.on('connection', (socket) => {
  const userIdent = socket.user ? `${socket.user.name} (${socket.user.role})` : 'guest';
  console.log(`Socket connected: ${socket.id} [${userIdent}]`);

  // Join an order-specific room with strict ownership verification
  socket.on('joinOrder', async (orderId) => {
    try {
      if (!orderId) return;
      if (!socket.user) {
        return socket.emit('socketError', { message: 'Authentication required to join order room' });
      }

      const order = await Order.findById(orderId);
      if (!order) {
        return socket.emit('socketError', { message: 'Order not found' });
      }

      const isOwner = order.user && order.user.toString() === socket.user._id.toString();
      const isAdmin = socket.user.role === 'admin';
      const isAssignedDelivery =
        order.deliveryPartner &&
        order.deliveryPartner.toString() === socket.user._id.toString();

      if (!isOwner && !isAdmin && !isAssignedDelivery) {
        return socket.emit('socketError', { message: 'Unauthorized to join this order room' });
      }

      socket.join(`order_${orderId}`);
      console.log(`Socket ${socket.id} authorized for order_${orderId}`);
      socket.emit('joinedRoom', { room: `order_${orderId}` });
    } catch (err) {
      socket.emit('socketError', { message: 'Failed to join order room' });
    }
  });

  // Join admin room with role-based check
  socket.on('joinAdmin', () => {
    if (!socket.user || socket.user.role !== 'admin') {
      return socket.emit('socketError', { message: 'Unauthorized: Admin privileges required' });
    }
    socket.join('admin');
    console.log(`Socket ${socket.id} joined admin room`);
    socket.emit('joinedRoom', { room: 'admin' });
  });

  // Join delivery room with role-based check
  socket.on('joinDelivery', () => {
    if (!socket.user || (socket.user.role !== 'delivery' && socket.user.role !== 'admin')) {
      return socket.emit('socketError', { message: 'Unauthorized: Delivery privileges required' });
    }
    socket.join('delivery');
    console.log(`Socket ${socket.id} joined delivery room`);
    socket.emit('joinedRoom', { room: 'delivery' });
  });

  socket.on('disconnect', () => {
    console.log(`Socket disconnected: ${socket.id}`);
  });
});

// --------------- Start Server ---------------
const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
