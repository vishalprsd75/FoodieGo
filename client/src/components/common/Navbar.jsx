import { Link, useNavigate } from 'react-router-dom';
import { Search, MapPin, ShoppingCart, User, ChevronDown, Menu, X, LogOut, Heart, ClipboardList } from 'lucide-react';
import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';

const Navbar = () => {
  const { user, isAuthenticated, logout } = useAuth();
  const { itemCount } = useCart();
  const navigate = useNavigate();
  const [showMobileMenu, setShowMobileMenu] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  return (
    <nav className="bg-white shadow-nav sticky top-0 z-50">
      <div className="page-container">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-primary-500 to-primary-600 flex items-center justify-center shadow-md group-hover:shadow-lg transition-shadow">
              <span className="text-white font-bold text-lg font-display">F</span>
            </div>
            <span className="text-xl font-bold font-display text-secondary-900">
              Foodie<span className="text-primary-500">Go</span>
            </span>
          </Link>

          {/* Location */}
          <div className="hidden md:flex items-center gap-2 text-sm cursor-pointer hover:text-primary-500 transition-colors px-3 py-1.5 rounded-lg hover:bg-primary-50">
            <MapPin className="w-4 h-4 text-primary-500" />
            <span className="font-medium text-secondary-700">Mumbai, Maharashtra</span>
            <ChevronDown className="w-3.5 h-3.5 text-secondary-400" />
          </div>

          {/* Search - Desktop */}
          <div className="hidden lg:flex items-center flex-1 max-w-md mx-6">
            <div className="relative w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
              <input
                type="text"
                placeholder="Search restaurants, dishes..."
                className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent focus:bg-white transition-all"
                onFocus={() => navigate('/restaurants')}
              />
            </div>
          </div>

          {/* Right side */}
          <div className="flex items-center gap-2">
            {isAuthenticated ? (
              <>
                {/* Cart */}
                <Link to="/cart" className="relative p-2.5 hover:bg-gray-100 rounded-xl transition-colors">
                  <ShoppingCart className="w-5 h-5 text-secondary-700" />
                  {itemCount > 0 && (
                    <span className="absolute -top-0.5 -right-0.5 w-5 h-5 bg-primary-500 text-white text-xs font-bold rounded-full flex items-center justify-center animate-scale-in">
                      {itemCount}
                    </span>
                  )}
                </Link>

                {/* Profile dropdown */}
                <div className="relative">
                  <button
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                    className="flex items-center gap-2 px-3 py-2 hover:bg-gray-100 rounded-xl transition-colors"
                  >
                    <div className="w-8 h-8 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center">
                      <span className="text-white text-sm font-semibold">
                        {user?.name?.charAt(0)?.toUpperCase()}
                      </span>
                    </div>
                    <span className="hidden md:block text-sm font-medium text-secondary-700">
                      {user?.name?.split(' ')[0]}
                    </span>
                    <ChevronDown className="w-3.5 h-3.5 text-secondary-400 hidden md:block" />
                  </button>

                  {showProfileMenu && (
                    <>
                      <div className="fixed inset-0 z-10" onClick={() => setShowProfileMenu(false)} />
                      <div className="absolute right-0 mt-2 w-56 bg-white rounded-2xl shadow-lg border border-gray-100 py-2 z-20 animate-slide-down">
                        <div className="px-4 py-2 border-b border-gray-100">
                          <p className="text-sm font-semibold text-secondary-800">{user?.name}</p>
                          <p className="text-xs text-secondary-400">{user?.email}</p>
                        </div>
                        <Link to="/profile" onClick={() => setShowProfileMenu(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors">
                          <User className="w-4 h-4 text-secondary-500" />
                          <span className="text-sm text-secondary-700">My Profile</span>
                        </Link>
                        <Link to="/orders" onClick={() => setShowProfileMenu(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors">
                          <ClipboardList className="w-4 h-4 text-secondary-500" />
                          <span className="text-sm text-secondary-700">My Orders</span>
                        </Link>
                        <Link to="/profile" onClick={() => setShowProfileMenu(false)} className="flex items-center gap-3 px-4 py-2.5 hover:bg-gray-50 transition-colors">
                          <Heart className="w-4 h-4 text-secondary-500" />
                          <span className="text-sm text-secondary-700">Favourites</span>
                        </Link>
                        <div className="border-t border-gray-100 mt-1 pt-1">
                          <button
                            onClick={() => { logout(); setShowProfileMenu(false); navigate('/'); }}
                            className="flex items-center gap-3 px-4 py-2.5 hover:bg-red-50 transition-colors w-full text-left"
                          >
                            <LogOut className="w-4 h-4 text-red-500" />
                            <span className="text-sm text-red-500 font-medium">Logout</span>
                          </button>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              </>
            ) : (
              <div className="flex items-center gap-2">
                <Link to="/login" className="btn-ghost text-sm">Login</Link>
                <Link to="/register" className="btn-primary text-sm py-2 px-4">Sign Up</Link>
              </div>
            )}

            {/* Mobile menu */}
            <button className="md:hidden p-2 hover:bg-gray-100 rounded-lg" onClick={() => setShowMobileMenu(!showMobileMenu)}>
              {showMobileMenu ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {showMobileMenu && (
          <div className="md:hidden border-t border-gray-100 py-4 animate-slide-down">
            <div className="relative mb-4">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-secondary-400" />
              <input type="text" placeholder="Search..." className="w-full pl-10 pr-4 py-2.5 bg-gray-50 border border-gray-200 rounded-xl text-sm" />
            </div>
            <div className="flex items-center gap-2 text-sm px-2 py-2">
              <MapPin className="w-4 h-4 text-primary-500" />
              <span className="text-secondary-600">Mumbai, Maharashtra</span>
            </div>
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navbar;

