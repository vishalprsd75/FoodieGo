import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  Star, Clock, MapPin, Sparkles, Plus, Minus, ShoppingCart, 
  Search, ShieldCheck, Tag, Info, ArrowLeft, Heart, CheckCircle2 
} from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { restaurantAPI, reviewAPI } from '../../utils/api';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

const RestaurantDetailPage = () => {
  const { id } = useParams();
  const { cart, addToCart, updateQuantity, itemCount } = useCart();

  const [restaurant, setRestaurant] = useState(null);
  const [menuItems, setMenuItems] = useState([]);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [vegOnly, setVegOnly] = useState(false);
  const [searchItem, setSearchItem] = useState('');
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRestaurantData = async () => {
      try {
        setLoading(true);
        const [restRes, menuRes, reviewRes] = await Promise.all([
          restaurantAPI.getById(id),
          restaurantAPI.getMenu(id),
          reviewAPI.getForRestaurant(id).catch(() => ({ data: { data: [] } }))
        ]);

        if (restRes.data?.data) setRestaurant(restRes.data.data);
        if (menuRes.data?.data) {
          const items = menuRes.data.data;
          setMenuItems(items);
          // Extract unique categories
          const cats = [];
          items.forEach(item => {
            if (item.category && !cats.some(c => c._id === item.category._id)) {
              cats.push(item.category);
            }
          });
          setCategories(cats);
        }
        if (reviewRes.data?.data) setReviews(reviewRes.data.data);
      } catch (err) {
        console.error('Error fetching restaurant details:', err);
        toast.error('Failed to load restaurant details');
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurantData();
  }, [id]);

  // Filter items
  const filteredItems = menuItems.filter(item => {
    if (vegOnly && !item.isVeg) return false;
    if (selectedCategory !== 'all' && item.category?._id !== selectedCategory) return false;
    if (searchItem && !item.name.toLowerCase().includes(searchItem.toLowerCase())) return false;
    return true;
  });

  // Helper to get item count in cart
  const getItemCartQty = (foodId) => {
    if (!cart?.items) return 0;
    const found = cart.items.find(i => (i.foodItem?._id || i.foodItem) === foodId);
    return found ? found.quantity : 0;
  };

  const getItemCartId = (foodId) => {
    if (!cart?.items) return null;
    const found = cart.items.find(i => (i.foodItem?._id || i.foodItem) === foodId);
    return found ? found._id : null;
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="page-container py-12 animate-pulse space-y-6">
          <div className="h-48 bg-slate-200 rounded-3xl" />
          <div className="h-10 bg-slate-200 rounded-xl w-1/3" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {[1, 2, 3, 4].map(n => (
              <div key={n} className="h-32 bg-slate-200 rounded-2xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (!restaurant) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="page-container py-24 text-center">
          <h2 className="text-2xl font-bold text-slate-800">Restaurant not found</h2>
          <Link to="/restaurants" className="btn-primary mt-4 inline-block">
            Back to Restaurants
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col pb-24">
      <Navbar />

      {/* Restaurant Header Banner */}
      <div className="bg-white border-b border-slate-200">
        <div className="page-container py-6">
          {/* Back button */}
          <Link to="/restaurants" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-4 transition-colors">
            <ArrowLeft className="w-4 h-4" />
            <span>Back to All Restaurants</span>
          </Link>

          {/* Restaurant Details Card */}
          <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 p-6 sm:p-8 items-center">
              {/* Image */}
              <div className="md:col-span-4 aspect-[4/3] rounded-2xl overflow-hidden shadow-inner">
                <img
                  src={restaurant.image}
                  alt={restaurant.name}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Info */}
              <div className="md:col-span-8 space-y-4">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
                      {restaurant.name}
                    </h1>
                    <p className="text-slate-500 text-sm mt-1">
                      {restaurant.cuisine?.join(' • ')}
                    </p>
                    <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-primary-500" />
                      <span>{restaurant.address?.street}, {restaurant.address?.area}, {restaurant.address?.city}</span>
                    </p>
                  </div>

                  {/* Rating box */}
                  <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-3 text-center min-w-[80px]">
                    <div className="flex items-center justify-center gap-1 text-emerald-700 font-extrabold text-lg">
                      <Star className="w-5 h-5 fill-emerald-600 text-emerald-600" />
                      <span>{restaurant.rating}</span>
                    </div>
                    <span className="text-[11px] text-emerald-600 font-medium block mt-0.5">
                      {restaurant.totalRatings || 500}+ ratings
                    </span>
                  </div>
                </div>

                <p className="text-slate-600 text-sm leading-relaxed max-w-2xl">
                  {restaurant.description}
                </p>

                {/* Key Metrics */}
                <div className="grid grid-cols-3 gap-4 pt-3 border-t border-slate-100 max-w-md">
                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-orange-100 text-orange-600 flex items-center justify-center shrink-0">
                      <Clock className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400">Delivery Time</p>
                      <p className="text-xs sm:text-sm font-bold text-slate-800">{restaurant.deliveryTime} mins</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                      <Tag className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400">Delivery Fee</p>
                      <p className="text-xs sm:text-sm font-bold text-slate-800">₹{restaurant.deliveryCharge}</p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <div className="w-9 h-9 rounded-xl bg-purple-100 text-purple-600 flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <p className="text-[10px] uppercase font-bold text-slate-400">Min Order</p>
                      <p className="text-xs sm:text-sm font-bold text-slate-800">₹{restaurant.minOrder}</p>
                    </div>
                  </div>
                </div>

                {/* Restaurant Offers */}
                {restaurant.offers && restaurant.offers.length > 0 && (
                  <div className="flex flex-wrap items-center gap-2 pt-2">
                    {restaurant.offers.map((offer, idx) => (
                      <div key={idx} className="bg-amber-50 border border-amber-200 text-amber-800 text-xs px-3 py-1.5 rounded-xl font-medium flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                        <span>{offer.title} • Use code: <strong>{offer.code}</strong></span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Menu & Food Section */}
      <div className="page-container py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Menu Categories Sidebar */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-2xl p-4 shadow-sm border border-slate-200 sticky top-24 space-y-2">
              <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider px-3 py-2">
                Menu Categories
              </h3>
              <button
                onClick={() => setSelectedCategory('all')}
                className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                  selectedCategory === 'all'
                    ? 'bg-primary-500 text-white shadow-sm'
                    : 'text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span>Full Menu</span>
                <span className="text-[11px] opacity-80">{menuItems.length}</span>
              </button>
              {categories.map((cat) => {
                const count = menuItems.filter(i => i.category?._id === cat._id).length;
                return (
                  <button
                    key={cat._id}
                    onClick={() => setSelectedCategory(cat._id)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center justify-between ${
                      selectedCategory === cat._id
                        ? 'bg-primary-500 text-white shadow-sm'
                        : 'text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <span>{cat.name}</span>
                    <span className="text-[11px] opacity-80">{count}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Dishes List */}
          <div className="lg:col-span-9 space-y-6">
            {/* Filter Bar */}
            <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-200 flex flex-wrap items-center justify-between gap-4">
              {/* Veg Toggle */}
              <button
                onClick={() => setVegOnly(!vegOnly)}
                className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition-all border ${
                  vegOnly
                    ? 'bg-emerald-50 border-emerald-500 text-emerald-700'
                    : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
                }`}
              >
                <span className="w-3.5 h-3.5 border-2 border-emerald-600 rounded-sm flex items-center justify-center">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-600" />
                </span>
                <span>Veg Only</span>
              </button>

              {/* Dish search */}
              <div className="relative flex-1 max-w-xs">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  placeholder="Search in menu..."
                  value={searchItem}
                  onChange={(e) => setSearchItem(e.target.value)}
                  className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            {/* Menu Items */}
            {filteredItems.length === 0 ? (
              <div className="bg-white rounded-2xl p-12 text-center border border-slate-200">
                <p className="text-slate-500 text-sm">No items found matching your filters.</p>
              </div>
            ) : (
              <div className="space-y-4">
                {filteredItems.map((item) => {
                  const qty = getItemCartQty(item._id);
                  const cartItemId = getItemCartId(item._id);

                  return (
                    <div
                      key={item._id}
                      className="bg-white p-5 rounded-2xl border border-slate-200 hover:border-orange-200 shadow-sm transition-all flex flex-col sm:flex-row gap-5 justify-between items-start"
                    >
                      {/* Left: Info */}
                      <div className="space-y-2 flex-1">
                        <div className="flex items-center gap-2">
                          <span className={item.isVeg ? 'veg-indicator bg-white' : 'nonveg-indicator bg-white'}>
                            <span className={`w-2 h-2 rounded-full ${item.isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
                          </span>
                          {item.isBestseller && (
                            <span className="bg-amber-100 text-amber-800 text-[10px] font-extrabold px-2 py-0.5 rounded uppercase">
                              ★ Bestseller
                            </span>
                          )}
                          {item.spiceLevel && (
                            <span className="text-[10px] text-slate-500 uppercase font-medium bg-slate-100 px-2 py-0.5 rounded">
                              {item.spiceLevel} spice
                            </span>
                          )}
                        </div>

                        <h4 className="text-base font-bold text-slate-900">{item.name}</h4>

                        <div className="flex items-center gap-2">
                          <span className="text-base font-extrabold text-slate-900">₹{item.price}</span>
                          {item.originalPrice > item.price && (
                            <span className="text-xs text-slate-400 line-through">₹{item.originalPrice}</span>
                          )}
                        </div>

                        <p className="text-xs text-slate-500 leading-relaxed max-w-lg">
                          {item.description}
                        </p>

                        <div className="flex items-center gap-3 text-[11px] text-slate-400 pt-1">
                          {item.servesFor && <span>Serves {item.servesFor}</span>}
                          {item.calories > 0 && <span>• {item.calories} kcal</span>}
                        </div>
                      </div>

                      {/* Right: Image & Add to cart */}
                      <div className="relative shrink-0 flex flex-col items-center self-center sm:self-auto">
                        <div className="w-32 h-28 sm:w-36 sm:h-32 rounded-2xl overflow-hidden bg-slate-100 shadow-sm">
                          <img
                            src={item.image}
                            alt={item.name}
                            className="w-full h-full object-cover"
                          />
                        </div>

                        {/* Add Button or Quantity Controller */}
                        <div className="absolute -bottom-3 shadow-md bg-white rounded-xl border border-primary-200 overflow-hidden">
                          {qty > 0 ? (
                            <div className="flex items-center gap-3 px-3 py-1 bg-primary-500 text-white font-bold text-xs">
                              <button
                                onClick={() => updateQuantity(cartItemId, qty - 1)}
                                className="hover:bg-primary-600 p-1 rounded"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="font-mono text-sm">{qty}</span>
                              <button
                                onClick={() => updateQuantity(cartItemId, qty + 1)}
                                className="hover:bg-primary-600 p-1 rounded"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => addToCart(item._id, restaurant._id)}
                              className="px-6 py-1.5 bg-white hover:bg-primary-50 text-primary-600 font-extrabold text-xs transition-colors flex items-center gap-1 active:scale-95"
                            >
                              <span>ADD</span>
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Floating Bottom Cart Bar (if items in cart) */}
      {itemCount > 0 && (
        <div className="fixed bottom-4 left-1/2 -translate-x-1/2 w-full max-w-xl px-4 z-40 animate-slide-up">
          <div className="bg-slate-900 text-white p-4 rounded-2xl shadow-2xl flex items-center justify-between border border-slate-700">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-primary-500 flex items-center justify-center font-bold">
                <ShoppingCart className="w-5 h-5 text-white" />
              </div>
              <div>
                <p className="text-xs text-slate-400 uppercase font-bold tracking-wider">{itemCount} items added</p>
                <p className="text-base font-extrabold">₹{cart?.total || 0} <span className="text-xs font-normal text-slate-400">(incl. taxes)</span></p>
              </div>
            </div>

            <Link
              to="/cart"
              className="bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs sm:text-sm px-6 py-2.5 rounded-xl transition-all shadow-md active:scale-95"
            >
              View Cart & Checkout →
            </Link>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default RestaurantDetailPage;
