import { useState, useEffect } from 'react';
import { 
  Store, Search, Plus, Star, MapPin, Trash2, Edit3, 
  Power, ChevronRight, X, Clock, DollarSign 
} from 'lucide-react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminNavbar from '../../components/admin/AdminNavbar';
import { restaurantAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const AdminRestaurants = () => {
  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // New restaurant state
  const [formData, setFormData] = useState({
    name: '',
    cuisine: 'North Indian, Mughlai',
    description: '',
    image: 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=800',
    deliveryTime: 30,
    deliveryCharge: 40,
    minOrder: 199,
    commission: 15,
    street: 'Bandra Linking Road',
    area: 'Bandra West',
    city: 'Mumbai',
    isVeg: false
  });

  const fetchRestaurants = async () => {
    try {
      setLoading(true);
      const { data } = await restaurantAPI.getAll({ search });
      if (data.success) {
        setRestaurants(data.data);
      }
    } catch (err) {
      console.error('Error fetching restaurants:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRestaurants();
  }, []);

  const handleToggleStatus = async (id) => {
    try {
      const { data } = await restaurantAPI.toggle(id);
      if (data.success) {
        toast.success('Restaurant status toggled');
        fetchRestaurants();
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this restaurant?')) return;
    try {
      await restaurantAPI.delete(id);
      toast.success('Restaurant removed');
      fetchRestaurants();
    } catch (err) {
      toast.error('Failed to delete');
    }
  };

  const handleCreateRestaurant = async (e) => {
    e.preventDefault();
    try {
      const payload = {
        name: formData.name,
        description: formData.description,
        cuisine: formData.cuisine.split(',').map(s => s.trim()),
        image: formData.image,
        deliveryTime: Number(formData.deliveryTime),
        deliveryCharge: Number(formData.deliveryCharge),
        minOrder: Number(formData.minOrder),
        commission: Number(formData.commission),
        address: {
          street: formData.street,
          area: formData.area,
          city: formData.city
        },
        isVeg: formData.isVeg
      };

      const { data } = await restaurantAPI.create(payload);
      if (data.success) {
        toast.success('Restaurant registered successfully!');
        setShowAddModal(false);
        fetchRestaurants();
      }
    } catch (err) {
      toast.error('Failed to create restaurant');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminNavbar title="Restaurant Partner Network" />

        <main className="p-8 space-y-6 flex-1 overflow-y-auto">
          {/* Action Header */}
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative max-w-sm w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search restaurants by name..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchRestaurants()}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="btn-primary text-xs py-2.5 px-5 flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Restaurant</span>
            </button>
          </div>

          {/* Restaurant Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {restaurants.map((rest) => (
              <div
                key={rest._id}
                className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col justify-between"
              >
                <div>
                  <div className="relative aspect-[16/9] bg-slate-100">
                    <img
                      src={rest.image}
                      alt={rest.name}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute top-3 right-3 flex gap-2">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold uppercase tracking-wider ${
                        rest.isActive ? 'bg-emerald-500 text-white shadow' : 'bg-rose-500 text-white shadow'
                      }`}>
                        {rest.isActive ? 'ACTIVE' : 'INACTIVE'}
                      </span>
                    </div>
                  </div>

                  <div className="p-5 space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="font-extrabold text-base text-slate-900">{rest.name}</h3>
                      <div className="flex items-center gap-1 bg-emerald-50 text-emerald-700 font-extrabold text-xs px-2 py-0.5 rounded">
                        <Star className="w-3 h-3 fill-emerald-600" />
                        <span>{rest.rating}</span>
                      </div>
                    </div>

                    <p className="text-xs text-slate-500 truncate">{rest.cuisine?.join(', ')}</p>

                    <p className="text-[11px] text-slate-400 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                      <span className="truncate">{rest.address?.area}, {rest.address?.city}</span>
                    </p>

                    <div className="pt-3 border-t border-slate-100 grid grid-cols-3 gap-2 text-[11px] text-slate-500 text-center">
                      <div className="bg-slate-50 p-1.5 rounded-lg">
                        <span className="block font-bold text-slate-900">{rest.deliveryTime}m</span>
                        <span className="text-[10px] text-slate-400">Time</span>
                      </div>
                      <div className="bg-slate-50 p-1.5 rounded-lg">
                        <span className="block font-bold text-slate-900">₹{rest.deliveryCharge}</span>
                        <span className="text-[10px] text-slate-400">Fee</span>
                      </div>
                      <div className="bg-slate-50 p-1.5 rounded-lg">
                        <span className="block font-bold text-slate-900">{rest.commission}%</span>
                        <span className="text-[10px] text-slate-400">Comm.</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Bottom Actions */}
                <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between">
                  <button
                    onClick={() => handleToggleStatus(rest._id)}
                    className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-colors flex items-center gap-1 ${
                      rest.isActive
                        ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                        : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                    }`}
                  >
                    <Power className="w-3.5 h-3.5" />
                    <span>{rest.isActive ? 'Deactivate' : 'Activate'}</span>
                  </button>

                  <button
                    onClick={() => handleDelete(rest._id)}
                    className="p-2 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Add Restaurant Modal */}
          {showAddModal && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleCreateRestaurant} className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-lg font-bold text-slate-900">Add Partner Restaurant</h3>
                  <button type="button" onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Restaurant Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Royal Nawabs"
                    className="input-field text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Cuisines (comma separated)</label>
                  <input
                    type="text"
                    value={formData.cuisine}
                    onChange={(e) => setFormData({ ...formData, cuisine: e.target.value })}
                    placeholder="Biryani, North Indian, Kebabs"
                    className="input-field text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Banner Image URL</label>
                  <input
                    type="url"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="input-field text-xs"
                  />
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Delivery Time (mins)</label>
                    <input
                      type="number"
                      value={formData.deliveryTime}
                      onChange={(e) => setFormData({ ...formData, deliveryTime: e.target.value })}
                      className="input-field text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Delivery Fee (₹)</label>
                    <input
                      type="number"
                      value={formData.deliveryCharge}
                      onChange={(e) => setFormData({ ...formData, deliveryCharge: e.target.value })}
                      className="input-field text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Commission (%)</label>
                    <input
                      type="number"
                      value={formData.commission}
                      onChange={(e) => setFormData({ ...formData, commission: e.target.value })}
                      className="input-field text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Area / Neighborhood</label>
                    <input
                      type="text"
                      value={formData.area}
                      onChange={(e) => setFormData({ ...formData, area: e.target.value })}
                      placeholder="e.g. Bandra West"
                      className="input-field text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">City</label>
                    <input
                      type="text"
                      value={formData.city}
                      onChange={(e) => setFormData({ ...formData, city: e.target.value })}
                      className="input-field text-xs"
                    />
                  </div>
                </div>

                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-3 rounded-xl border border-slate-200 text-xs font-bold">
                    Cancel
                  </button>
                  <button type="submit" className="flex-1 btn-primary text-xs py-3">
                    Register Restaurant
                  </button>
                </div>
              </form>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminRestaurants;
