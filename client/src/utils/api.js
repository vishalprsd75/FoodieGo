import axios from 'axios';

// Vite environment variable configuration with resilient localhost fallback
const rawApiUrl = import.meta.env.VITE_API_URL || '/api';
const API_BASE_URL = rawApiUrl.startsWith('http')
  ? (rawApiUrl.replace(/\/+$/, '').endsWith('/api') ? rawApiUrl.replace(/\/+$/, '') : `${rawApiUrl.replace(/\/+$/, '')}/api`)
  : rawApiUrl;

const api = axios.create({
  baseURL: API_BASE_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('foodiego_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('foodiego_token');
      localStorage.removeItem('foodiego_user');
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

// Auth APIs
export const authAPI = {
  register: (data) => api.post('/auth/register', data),
  login: (data) => api.post('/auth/login', data),
  getMe: () => api.get('/auth/me'),
  updateProfile: (data) => api.put('/auth/profile', data),
  updatePassword: (data) => api.put('/auth/password', data),
  logout: () => api.post('/auth/logout'),
};

// Restaurant APIs
export const restaurantAPI = {
  getAll: (params) => api.get('/restaurants', { params }),
  getById: (id) => api.get(`/restaurants/${id}`),
  getMenu: (id) => api.get(`/restaurants/${id}/menu`),
  getPopular: () => api.get('/restaurants/popular'),
  search: (query) => api.get('/restaurants/search', { params: { q: query } }),
  create: (data) => api.post('/restaurants', data),
  update: (id, data) => api.put(`/restaurants/${id}`, data),
  delete: (id) => api.delete(`/restaurants/${id}`),
  toggle: (id) => api.patch(`/restaurants/${id}/toggle`),
  addOffer: (id, data) => api.post(`/restaurants/${id}/offers`, data),
  removeOffer: (id, offerId) => api.delete(`/restaurants/${id}/offers/${offerId}`),
};

// Food APIs
export const foodAPI = {
  getAll: (params) => api.get('/food', { params }),
  getById: (id) => api.get(`/food/${id}`),
  getBestsellers: () => api.get('/food/bestsellers'),
  getRecommended: () => api.get('/food/recommended'),
  search: (query) => api.get('/food/search', { params: { q: query } }),
  getByCategory: (categoryId) => api.get(`/food/category/${categoryId}`),
  create: (data) => api.post('/food', data),
  update: (id, data) => api.put(`/food/${id}`, data),
  delete: (id) => api.delete(`/food/${id}`),
  toggleAvailability: (id) => api.patch(`/food/${id}/toggle`),
};

// Category APIs
export const categoryAPI = {
  getAll: () => api.get('/categories'),
  getById: (id) => api.get(`/categories/${id}`),
  create: (data) => api.post('/categories', data),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

// Cart APIs
export const cartAPI = {
  get: () => api.get('/cart'),
  add: (data) => api.post('/cart', data),
  updateItem: (itemId, data) => api.put(`/cart/${itemId}`, data),
  removeItem: (itemId) => api.delete(`/cart/${itemId}`),
  clear: () => api.delete('/cart'),
  applyCoupon: (data) => api.post('/cart/coupon', data),
};

// Order APIs
export const orderAPI = {
  create: (data) => api.post('/orders', data),
  getMyOrders: (params) => api.get('/orders/my-orders', { params }),
  getById: (id) => api.get(`/orders/${id}`),
  getAll: (params) => api.get('/orders', { params }),
  updateStatus: (id, data) => api.put(`/orders/${id}/status`, data),
  cancel: (id, data) => api.put(`/orders/${id}/cancel`, data),
  assignPartner: (id, data) => api.put(`/orders/${id}/assign`, data),
  rate: (id, data) => api.put(`/orders/${id}/rate`, data),
  getStats: () => api.get('/orders/stats'),
  getRecent: () => api.get('/orders/recent'),
};

// Delivery APIs
export const deliveryAPI = {
  getDashboard: () => api.get('/delivery/dashboard'),
  getPending: () => api.get('/delivery/pending'),
  getActive: () => api.get('/delivery/active'),
  accept: (orderId) => api.put(`/delivery/${orderId}/accept`),
  reject: (orderId) => api.put(`/delivery/${orderId}/reject`),
  updateStatus: (orderId, data) => api.put(`/delivery/${orderId}/status`, data),
  getHistory: (params) => api.get('/delivery/history', { params }),
  toggleAvailability: () => api.put('/delivery/availability'),
  getEarnings: () => api.get('/delivery/earnings'),
};

// Coupon APIs
export const couponAPI = {
  getAll: (params) => api.get('/coupons', { params }),
  create: (data) => api.post('/coupons', data),
  update: (id, data) => api.put(`/coupons/${id}`, data),
  delete: (id) => api.delete(`/coupons/${id}`),
  toggle: (id) => api.patch(`/coupons/${id}/toggle`),
  validate: (data) => api.post('/coupons/validate', data),
};

// Review APIs
export const reviewAPI = {
  getForRestaurant: (restaurantId, params) => api.get(`/reviews/restaurant/${restaurantId}`, { params }),
  create: (data) => api.post('/reviews', data),
  delete: (id) => api.delete(`/reviews/${id}`),
  getMyReviews: () => api.get('/reviews/my-reviews'),
};

// Admin APIs
export const adminAPI = {
  getDashboardStats: () => api.get('/admin/dashboard'),
  getRevenueAnalytics: () => api.get('/admin/analytics/revenue'),
  getOrderAnalytics: () => api.get('/admin/analytics/orders'),
  getTopRestaurants: () => api.get('/admin/top-restaurants'),
  getPopularItems: () => api.get('/admin/popular-items'),
  getOrderStatusDistribution: () => api.get('/admin/order-status'),
  getAllCustomers: (params) => api.get('/admin/customers', { params }),
  getCustomerById: (id) => api.get(`/admin/customers/${id}`),
  toggleCustomerStatus: (id) => api.patch(`/admin/customers/${id}/toggle`),
  getAllPartners: (params) => api.get('/admin/partners', { params }),
  getPartnerById: (id) => api.get(`/admin/partners/${id}`),
  togglePartnerStatus: (id) => api.patch(`/admin/partners/${id}/toggle`),
  getPayments: (params) => api.get('/admin/payments', { params }),
  getPaymentStats: () => api.get('/admin/payment-stats'),
  getSettings: () => api.get('/admin/settings'),
  updateSettings: (data) => api.put('/admin/settings', data),
};

export default api;

