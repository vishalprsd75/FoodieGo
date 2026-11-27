import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';

// Common
import LoadingScreen from './components/common/LoadingScreen';

// Customer Pages
import HomePage from './pages/customer/HomePage';
import RestaurantsPage from './pages/customer/RestaurantsPage';
import RestaurantDetailPage from './pages/customer/RestaurantDetailPage';
import CartPage from './pages/customer/CartPage';
import CheckoutPage from './pages/customer/CheckoutPage';
import OrdersPage from './pages/customer/OrdersPage';
import OrderTrackingPage from './pages/customer/OrderTrackingPage';
import ProfilePage from './pages/customer/ProfilePage';
import LoginPage from './pages/customer/LoginPage';
import RegisterPage from './pages/customer/RegisterPage';

// Delivery Pages
import DeliveryLoginPage from './pages/delivery/DeliveryLoginPage';
import DeliveryDashboard from './pages/delivery/DeliveryDashboard';
import DeliveryRequests from './pages/delivery/DeliveryRequests';
import ActiveDelivery from './pages/delivery/ActiveDelivery';
import DeliveryHistory from './pages/delivery/DeliveryHistory';
import DeliveryProfile from './pages/delivery/DeliveryProfile';

// Admin Pages
import AdminLogin from './pages/admin/AdminLogin';
import AdminDashboard from './pages/admin/AdminDashboard';
import AdminRestaurants from './pages/admin/AdminRestaurants';
import AdminOrders from './pages/admin/AdminOrders';
import AdminCustomers from './pages/admin/AdminCustomers';
import AdminDeliveryPartners from './pages/admin/AdminDeliveryPartners';
import AdminFoodItems from './pages/admin/AdminFoodItems';
import AdminCoupons from './pages/admin/AdminCoupons';
import AdminPayments from './pages/admin/AdminPayments';
import AdminSettings from './pages/admin/AdminSettings';

const ProtectedRoute = ({ children, role }) => {
  const { user, loading, isAuthenticated } = useAuth();

  if (loading) return <LoadingScreen />;
  if (!isAuthenticated) {
    if (role === 'admin') return <Navigate to="/admin/login" />;
    if (role === 'delivery') return <Navigate to="/delivery/login" />;
    return <Navigate to="/login" />;
  }
  if (role && user?.role !== role) return <Navigate to="/" />;
  return children;
};

function App() {
  const { loading } = useAuth();

  if (loading) return <LoadingScreen />;

  return (
    <Routes>
      {/* Customer Routes */}
      <Route path="/" element={<HomePage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />
      <Route path="/restaurants" element={<RestaurantsPage />} />
      <Route path="/restaurant/:id" element={<RestaurantDetailPage />} />
      <Route path="/cart" element={<ProtectedRoute role="customer"><CartPage /></ProtectedRoute>} />
      <Route path="/checkout" element={<ProtectedRoute role="customer"><CheckoutPage /></ProtectedRoute>} />
      <Route path="/orders" element={<ProtectedRoute role="customer"><OrdersPage /></ProtectedRoute>} />
      <Route path="/order/:id" element={<ProtectedRoute role="customer"><OrderTrackingPage /></ProtectedRoute>} />
      <Route path="/profile" element={<ProtectedRoute role="customer"><ProfilePage /></ProtectedRoute>} />

      {/* Delivery Partner Routes */}
      <Route path="/delivery/login" element={<DeliveryLoginPage />} />
      <Route path="/delivery" element={<ProtectedRoute role="delivery"><DeliveryDashboard /></ProtectedRoute>} />
      <Route path="/delivery/requests" element={<ProtectedRoute role="delivery"><DeliveryRequests /></ProtectedRoute>} />
      <Route path="/delivery/active" element={<ProtectedRoute role="delivery"><ActiveDelivery /></ProtectedRoute>} />
      <Route path="/delivery/history" element={<ProtectedRoute role="delivery"><DeliveryHistory /></ProtectedRoute>} />
      <Route path="/delivery/profile" element={<ProtectedRoute role="delivery"><DeliveryProfile /></ProtectedRoute>} />

      {/* Admin Routes */}
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/restaurants" element={<ProtectedRoute role="admin"><AdminRestaurants /></ProtectedRoute>} />
      <Route path="/admin/orders" element={<ProtectedRoute role="admin"><AdminOrders /></ProtectedRoute>} />
      <Route path="/admin/customers" element={<ProtectedRoute role="admin"><AdminCustomers /></ProtectedRoute>} />
      <Route path="/admin/delivery-partners" element={<ProtectedRoute role="admin"><AdminDeliveryPartners /></ProtectedRoute>} />
      <Route path="/admin/food-items" element={<ProtectedRoute role="admin"><AdminFoodItems /></ProtectedRoute>} />
      <Route path="/admin/coupons" element={<ProtectedRoute role="admin"><AdminCoupons /></ProtectedRoute>} />
      <Route path="/admin/payments" element={<ProtectedRoute role="admin"><AdminPayments /></ProtectedRoute>} />
      <Route path="/admin/settings" element={<ProtectedRoute role="admin"><AdminSettings /></ProtectedRoute>} />

      {/* Catch all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

