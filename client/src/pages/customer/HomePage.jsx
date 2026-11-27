import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Search, MapPin, Star, Clock, Sparkles, ArrowRight, ShieldCheck, 
  Bike, Award, Percent, ChevronRight, Plus, Heart 
} from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { restaurantAPI, foodAPI, categoryAPI } from '../../utils/api';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

const HomePage = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [categories, setCategories] = useState([]);
  const [popularRestaurants, setPopularRestaurants] = useState([]);
  const [bestsellerDishes, setBestsellerDishes] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const [catRes, restRes, foodRes] = await Promise.all([
          categoryAPI.getAll().catch(() => ({ data: { data: [] } })),
          restaurantAPI.getAll({ limit: 8, sort: '-rating' }).catch(() => ({ data: { data: [] } })),
          foodAPI.getBestsellers().catch(() => ({ data: { data: [] } })),
        ]);

        if (catRes.data?.data) setCategories(catRes.data.data);
        if (restRes.data?.data) setPopularRestaurants(restRes.data.data);
        if (foodRes.data?.data) setBestsellerDishes(foodRes.data.data);
      } catch (error) {
        console.error('Error fetching home data:', error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/restaurants?search=${encodeURIComponent(searchQuery.trim())}`);
    } else {
      navigate('/restaurants');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-br from-amber-500 via-primary-500 to-red-600 text-white py-16 lg:py-24">
        {/* Abstract background shapes */}
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#fff_1px,transparent_1px)] [background-size:16px_16px]" />
        <div className="absolute -top-24 -right-24 w-96 h-96 bg-white/10 rounded-full blur-3xl pointer-events-none" />
        <div className="absolute -bottom-24 -left-24 w-96 h-96 bg-black/10 rounded-full blur-3xl pointer-events-none" />

        <div className="page-container relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-md px-4 py-2 rounded-full text-sm font-semibold tracking-wide">
                <Sparkles className="w-4 h-4 text-amber-200" />
                <span>Craving something delicious? We’ve got you covered.</span>
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold font-display leading-tight tracking-tight">
                Your Cravings, <br />
                <span className="text-amber-200 underline decoration-white/40 decoration-wavy">Delivered</span> in Minutes.
              </h1>

              <p className="text-lg text-amber-50/90 max-w-xl font-normal leading-relaxed">
                Explore handpicked restaurants, authentic cuisines, and hot sizzling meals delivered straight to your door with lightning speed.
              </p>

              {/* Search Bar */}
              <form onSubmit={handleSearch} className="bg-white p-2 sm:p-2.5 rounded-2xl shadow-2xl flex flex-col sm:flex-row gap-2 max-w-2xl border border-white/40">
                <div className="flex items-center gap-2.5 px-3 py-2 text-slate-700 border-b sm:border-b-0 sm:border-r border-slate-200">
                  <MapPin className="w-5 h-5 text-primary-500 shrink-0" />
                  <span className="text-sm font-semibold truncate max-w-[130px]">Mumbai, MH</span>
                </div>
                <div className="flex-1 flex items-center gap-2 px-3">
                  <Search className="w-5 h-5 text-slate-400 shrink-0" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search biryani, pizza, burger or restaurant..."
                    className="w-full text-slate-800 text-sm focus:outline-none placeholder-slate-400 bg-transparent py-2"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-primary-500 hover:bg-primary-600 text-white font-bold px-7 py-3 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 shrink-0 text-sm"
                >
                  <span>Find Food</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </form>

              {/* Quick tags */}
              <div className="flex flex-wrap items-center gap-2 pt-2 text-xs sm:text-sm text-amber-100 font-medium">
                <span>Trending:</span>
                {['Dum Biryani', 'Cheesy Pizza', 'Butter Chicken', 'Crispy Dosa', 'Burgers'].map((tag) => (
                  <button
                    key={tag}
                    onClick={() => navigate(`/restaurants?search=${encodeURIComponent(tag)}`)}
                    className="bg-white/15 hover:bg-white/25 px-3 py-1 rounded-full transition-colors backdrop-blur-sm"
                  >
                    {tag}
                  </button>
                ))}
              </div>
            </div>

            {/* Hero Image Showcase */}
            <div className="lg:col-span-5 relative flex justify-center">
              <div className="relative w-full max-w-md">
                <div className="aspect-square rounded-3xl overflow-hidden shadow-2xl border-4 border-white/20 transform rotate-2 hover:rotate-0 transition-transform duration-500">
                  <img
                    src="https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=800"
                    alt="FoodieGo Feast"
                    className="w-full h-full object-cover"
                  />
                </div>

                {/* Floating Stats Badge */}
                <div className="absolute -bottom-6 -left-6 bg-white p-4 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-3 animate-slide-up">
                  <div className="w-12 h-12 rounded-xl bg-emerald-100 flex items-center justify-center text-emerald-600">
                    <Bike className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs text-slate-500 font-medium">Fastest Delivery</p>
                    <p className="text-base font-bold text-slate-800">25-30 Mins Avg.</p>
                  </div>
                </div>

                {/* Floating Rating Badge */}
                <div className="absolute -top-4 -right-4 bg-white px-4 py-2.5 rounded-2xl shadow-xl border border-slate-100 flex items-center gap-2">
                  <Star className="w-5 h-5 text-amber-500 fill-amber-500" />
                  <div>
                    <span className="font-bold text-slate-800 text-sm">4.8 / 5</span>
                    <span className="text-xs text-slate-400 block">50k+ Reviews</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Promo Offers */}
      <section className="py-8 bg-white border-b border-slate-100">
        <div className="page-container">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gradient-to-r from-orange-500 to-amber-500 rounded-2xl p-5 text-white flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded">Special Promo</span>
                <h4 className="text-xl font-bold font-display">Flat 50% OFF</h4>
                <p className="text-xs text-orange-100">Use code: <span className="font-mono font-bold bg-black/20 px-1.5 py-0.5 rounded">WELCOME50</span></p>
              </div>
              <Percent className="w-12 h-12 text-white/30" />
            </div>

            <div className="bg-gradient-to-r from-rose-500 to-pink-500 rounded-2xl p-5 text-white flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded">Free Perks</span>
                <h4 className="text-xl font-bold font-display">Free Delivery</h4>
                <p className="text-xs text-rose-100">On all orders above ₹199</p>
              </div>
              <Bike className="w-12 h-12 text-white/30" />
            </div>

            <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-2xl p-5 text-white flex items-center justify-between shadow-sm">
              <div className="space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider bg-white/20 px-2 py-0.5 rounded">Weekend Fest</span>
                <h4 className="text-xl font-bold font-display">Save Up to ₹150</h4>
                <p className="text-xs text-indigo-100">Use coupon: <span className="font-mono font-bold bg-black/20 px-1.5 py-0.5 rounded">BINGE150</span></p>
              </div>
              <Sparkles className="w-12 h-12 text-white/30" />
            </div>
          </div>
        </div>
      </section>

      {/* Food Categories */}
      <section className="py-12 bg-white">
        <div className="page-container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="section-title">Inspiration for your first order</h2>
              <p className="section-subtitle">Explore dishes from our most popular food categories</p>
            </div>
            <Link to="/restaurants" className="hidden sm:flex items-center gap-1 text-primary-500 font-semibold hover:text-primary-600 text-sm">
              <span>View All</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-9 gap-4">
            {categories.map((cat) => (
              <div
                key={cat._id || cat.name}
                onClick={() => navigate(`/restaurants?category=${encodeURIComponent(cat._id || cat.name)}`)}
                className="group cursor-pointer flex flex-col items-center text-center p-3 rounded-2xl hover:bg-orange-50/60 transition-all duration-300"
              >
                <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full overflow-hidden shadow-md group-hover:shadow-lg group-hover:scale-105 transition-all duration-300 border-2 border-slate-100 group-hover:border-primary-500 mb-2">
                  <img
                    src={cat.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200'}
                    alt={cat.name}
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                  />
                </div>
                <span className="text-xs sm:text-sm font-semibold text-slate-700 group-hover:text-primary-600">
                  {cat.name}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Top Bestselling Dishes with Quick Add */}
      <section className="py-12 bg-slate-50">
        <div className="page-container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-xs font-bold text-primary-500 uppercase tracking-widest block mb-1">Customer Favorites</span>
              <h2 className="section-title">Top Selling Dishes</h2>
            </div>
            <Link to="/restaurants" className="flex items-center gap-1 text-primary-500 font-semibold hover:text-primary-600 text-sm">
              <span>Explore Menu</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {bestsellerDishes.slice(0, 8).map((dish) => (
              <div key={dish._id} className="card group flex flex-col bg-white border border-slate-100 hover:border-orange-200">
                <div className="relative aspect-[4/3] overflow-hidden bg-slate-100">
                  <img
                    src={dish.image}
                    alt={dish.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {dish.isBestseller && (
                    <span className="absolute top-2 left-2 bg-amber-500 text-white text-[10px] font-bold uppercase px-2 py-0.5 rounded shadow">
                      ★ Bestseller
                    </span>
                  )}
                  <span className={`absolute bottom-2 left-2 ${dish.isVeg ? 'veg-indicator bg-white' : 'nonveg-indicator bg-white'} shadow-sm`}>
                    <span className={`w-2 h-2 rounded-full ${dish.isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
                  </span>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-1 mb-1">
                      <h4 className="font-bold text-slate-800 text-sm line-clamp-1 group-hover:text-primary-500 transition-colors">
                        {dish.name}
                      </h4>
                      <div className="flex items-center gap-0.5 bg-emerald-50 text-emerald-700 text-xs font-bold px-1.5 py-0.5 rounded">
                        <Star className="w-3 h-3 fill-emerald-600 text-emerald-600" />
                        <span>{dish.rating || 4.5}</span>
                      </div>
                    </div>
                    <p className="text-xs text-slate-500 line-clamp-2 mb-3">
                      {dish.description}
                    </p>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                    <div>
                      <span className="text-base font-extrabold text-slate-900">₹{dish.price}</span>
                      {dish.originalPrice > dish.price && (
                        <span className="text-xs text-slate-400 line-through ml-1.5">₹{dish.originalPrice}</span>
                      )}
                    </div>
                    <button
                      onClick={() => addToCart(dish._id, dish.restaurant?._id || dish.restaurant)}
                      className="bg-primary-50 hover:bg-primary-500 text-primary-600 hover:text-white font-bold text-xs px-3.5 py-2 rounded-xl border border-primary-200 hover:border-primary-500 transition-all flex items-center gap-1 active:scale-95"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>ADD</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Popular Restaurants Section */}
      <section className="py-12 bg-white">
        <div className="page-container">
          <div className="flex items-center justify-between mb-8">
            <div>
              <span className="text-xs font-bold text-primary-500 uppercase tracking-widest block mb-1">Top Rated</span>
              <h2 className="section-title">Popular Restaurants in Mumbai</h2>
            </div>
            <Link to="/restaurants" className="flex items-center gap-1 text-primary-500 font-semibold hover:text-primary-600 text-sm">
              <span>See All Restaurants</span>
              <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {popularRestaurants.map((restaurant) => (
              <Link
                key={restaurant._id}
                to={`/restaurant/${restaurant._id}`}
                className="card group bg-white border border-slate-100 hover:border-orange-200 transition-all duration-300"
              >
                <div className="relative aspect-[16/10] overflow-hidden bg-slate-100">
                  <img
                    src={restaurant.image}
                    alt={restaurant.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {restaurant.offers && restaurant.offers.length > 0 && (
                    <div className="absolute bottom-2 left-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-[11px] font-bold px-2.5 py-1 rounded-lg shadow">
                      {restaurant.offers[0].title}
                    </div>
                  )}
                  <div className="absolute top-2 right-2 bg-white/90 backdrop-blur-sm p-1.5 rounded-full text-slate-400 hover:text-red-500 transition-colors">
                    <Heart className="w-4 h-4" />
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex items-start justify-between gap-2 mb-1">
                    <h3 className="font-bold text-slate-800 text-base line-clamp-1 group-hover:text-primary-500 transition-colors">
                      {restaurant.name}
                    </h3>
                    <div className="flex items-center gap-1 bg-emerald-600 text-white text-xs font-bold px-1.5 py-0.5 rounded shrink-0">
                      <span>{restaurant.rating}</span>
                      <Star className="w-3 h-3 fill-white" />
                    </div>
                  </div>

                  <p className="text-xs text-slate-500 truncate mb-3">
                    {restaurant.cuisine?.join(', ')}
                  </p>

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{restaurant.deliveryTime} mins</span>
                    </div>
                    <span>•</span>
                    <div>₹{restaurant.deliveryCharge} delivery</div>
                    <span>•</span>
                    <div>₹{restaurant.minOrder} min</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose FoodieGo Feature Section */}
      <section className="py-16 bg-slate-50 border-t border-slate-200">
        <div className="page-container">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-3xl font-extrabold text-slate-900 font-display">Why Food Lovers Choose FoodieGo</h2>
            <p className="text-slate-500 text-sm mt-2">Engineered for speed, freshness, and the ultimate foodie satisfaction.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center mb-5">
                <Bike className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2 font-display">Superfast Delivery</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Hot food delivered at your doorstep within 30 minutes powered by our intelligent delivery dispatch network.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mb-5">
                <Award className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2 font-display">Curated Hygiene & Quality</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Only top-rated, certified hygienic kitchens and authentic culinary specialists are approved on our platform.
              </p>
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-sm border border-slate-100 text-center flex flex-col items-center">
              <div className="w-16 h-16 rounded-2xl bg-blue-100 text-blue-600 flex items-center justify-center mb-5">
                <ShieldCheck className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-800 mb-2 font-display">Live Realtime Tracking</h3>
              <p className="text-slate-500 text-sm leading-relaxed">
                Follow your order from restaurant flame to your plate with live step-by-step updates and partner contact.
              </p>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default HomePage;
