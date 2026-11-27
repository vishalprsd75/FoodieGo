import { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { 
  Search, Filter, Star, Clock, ChevronDown, Check, SlidersHorizontal, 
  MapPin, X, Heart 
} from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { restaurantAPI, categoryAPI } from '../../utils/api';

const RestaurantsPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [restaurants, setRestaurants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || '');
  const [vegOnly, setVegOnly] = useState(false);
  const [sortBy, setSortBy] = useState('rating'); // 'rating', 'deliveryTime', 'minOrder'
  const [minRating, setMinRating] = useState(0);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const { data } = await categoryAPI.getAll();
        if (data.success) setCategories(data.data);
      } catch (err) {
        console.error('Error fetching categories:', err);
      }
    };
    fetchCategories();
  }, []);

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        setLoading(true);
        const params = {};
        if (search) params.search = search;
        if (vegOnly) params.isVeg = true;
        if (minRating > 0) params.rating = minRating;

        let sortVal = '-rating';
        if (sortBy === 'deliveryTime') sortVal = 'deliveryTime';
        if (sortBy === 'minOrder') sortVal = 'minOrder';
        params.sort = sortVal;

        const { data } = await restaurantAPI.getAll(params);
        if (data.success) {
          let list = data.data;
          // Client-side category filtering if category is slug or name
          if (selectedCategory) {
            list = list.filter(r => 
              r.cuisine?.some(c => c.toLowerCase().includes(selectedCategory.toLowerCase()))
            );
          }
          setRestaurants(list);
        }
      } catch (err) {
        console.error('Error fetching restaurants:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, [search, selectedCategory, vegOnly, sortBy, minRating]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setSearchParams(search ? { search } : {});
  };

  const clearFilters = () => {
    setSearch('');
    setSelectedCategory('');
    setVegOnly(false);
    setSortBy('rating');
    setMinRating(0);
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      {/* Header and Search */}
      <div className="bg-white border-b border-slate-200 py-8 shadow-sm">
        <div className="page-container">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
                All Restaurants in Mumbai
              </h1>
              <p className="text-slate-500 text-sm mt-1">
                Discover {restaurants.length} top spots for quick delivery near you
              </p>
            </div>

            {/* Search Input */}
            <form onSubmit={handleSearchSubmit} className="relative max-w-md w-full">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="text"
                placeholder="Search restaurants, cuisines, dishes..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full pl-10 pr-10 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-primary-500 focus:bg-white transition-all"
              />
              {search && (
                <button
                  type="button"
                  onClick={() => setSearch('')}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </form>
          </div>

          {/* Quick Category Badges */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 pt-6 scrollbar-none">
            <button
              onClick={() => setSelectedCategory('')}
              className={`px-4 py-2 rounded-xl text-xs font-semibold shrink-0 transition-all ${
                !selectedCategory
                  ? 'bg-primary-500 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              All Cuisines
            </button>
            {categories.map((cat) => (
              <button
                key={cat._id || cat.name}
                onClick={() => setSelectedCategory(selectedCategory === cat.name ? '' : cat.name)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold shrink-0 transition-all flex items-center gap-1.5 ${
                  selectedCategory === cat.name
                    ? 'bg-primary-500 text-white shadow-sm'
                    : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
              >
                <span>{cat.icon || '🍽️'}</span>
                <span>{cat.name}</span>
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="page-container py-8 flex-1">
        {/* Filter bar */}
        <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 mb-8 flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-3">
            {/* Veg Only Toggle */}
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
              <span>Pure Veg Only</span>
            </button>

            {/* Rating Filter */}
            <div className="flex items-center gap-1 border border-slate-200 rounded-xl p-1 bg-white">
              {[0, 4.0, 4.5].map((val) => (
                <button
                  key={val}
                  onClick={() => setMinRating(minRating === val ? 0 : val)}
                  className={`px-2.5 py-1 rounded-lg text-xs font-bold flex items-center gap-1 transition-all ${
                    minRating === val
                      ? 'bg-amber-500 text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  <Star className="w-3 h-3 fill-current" />
                  <span>{val === 0 ? 'All' : `${val}+`}</span>
                </button>
              ))}
            </div>

            {(vegOnly || minRating > 0 || selectedCategory || search) && (
              <button
                onClick={clearFilters}
                className="text-xs font-semibold text-rose-600 hover:underline px-2"
              >
                Reset Filters
              </button>
            )}
          </div>

          {/* Sort By Dropdown */}
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600">
            <span>Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="rating">Rating: High to Low</option>
              <option value="deliveryTime">Delivery Time: Fastest</option>
              <option value="minOrder">Min Order: Lowest</option>
            </select>
          </div>
        </div>

        {/* Restaurants Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
              <div key={n} className="card bg-white animate-pulse">
                <div className="aspect-[16/10] bg-slate-200" />
                <div className="p-4 space-y-2">
                  <div className="h-5 bg-slate-200 rounded w-3/4" />
                  <div className="h-4 bg-slate-200 rounded w-1/2" />
                  <div className="h-4 bg-slate-200 rounded w-full pt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : restaurants.length === 0 ? (
          <div className="bg-white rounded-2xl p-12 text-center max-w-md mx-auto shadow-sm border border-slate-100">
            <div className="w-16 h-16 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
              🔍
            </div>
            <h3 className="text-lg font-bold text-slate-900 mb-1">No restaurants found</h3>
            <p className="text-slate-500 text-sm mb-6">
              Try adjusting your search criteria or clearing active filters.
            </p>
            <button
              onClick={clearFilters}
              className="btn-primary text-xs py-2 px-6"
            >
              Clear All Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {restaurants.map((restaurant) => (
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
                  {restaurant.isVeg && (
                    <div className="absolute top-2 left-2 bg-emerald-600 text-white text-[10px] font-bold px-2 py-0.5 rounded shadow">
                      PURE VEG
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

                  <p className="text-xs text-slate-500 truncate mb-2">
                    {restaurant.cuisine?.join(', ')}
                  </p>

                  <p className="text-[11px] text-slate-400 truncate mb-3 flex items-center gap-1">
                    <MapPin className="w-3 h-3 text-slate-400" />
                    <span>{restaurant.address?.area || 'Bandra'}, {restaurant.address?.city || 'Mumbai'}</span>
                  </p>

                  <div className="flex items-center justify-between text-xs text-slate-500 pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>{restaurant.deliveryTime} mins</span>
                    </div>
                    <span>•</span>
                    <div>₹{restaurant.deliveryCharge} fee</div>
                    <span>•</span>
                    <div>₹{restaurant.minOrder} min</div>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default RestaurantsPage;
