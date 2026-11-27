import { useState, useEffect } from 'react';
import { 
  UtensilsCrossed, Search, Plus, Trash2, Power, 
  Star, DollarSign, X, Check 
} from 'lucide-react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminNavbar from '../../components/admin/AdminNavbar';
import { foodAPI, restaurantAPI, categoryAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const AdminFoodItems = () => {
  const [items, setItems] = useState([]);
  const [restaurants, setRestaurants] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  // Form state
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    price: 299,
    originalPrice: 349,
    restaurant: '',
    category: '',
    isVeg: true,
    isBestseller: false,
    image: 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400'
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const [foodRes, restRes, catRes] = await Promise.all([
        foodAPI.getAll({ search }),
        restaurantAPI.getAll(),
        categoryAPI.getAll(),
      ]);

      if (foodRes.data?.data) setItems(foodRes.data.data);
      if (restRes.data?.data) {
        setRestaurants(restRes.data.data);
        if (restRes.data.data.length > 0 && !formData.restaurant) {
          setFormData(prev => ({ ...prev, restaurant: restRes.data.data[0]._id }));
        }
      }
      if (catRes.data?.data) {
        setCategories(catRes.data.data);
        if (catRes.data.data.length > 0 && !formData.category) {
          setFormData(prev => ({ ...prev, category: catRes.data.data[0]._id }));
        }
      }
    } catch (err) {
      console.error('Error fetching food items:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleToggle = async (id) => {
    try {
      const { data } = await foodAPI.toggleAvailability(id);
      if (data.success) {
        toast.success('Food availability updated');
        fetchData();
      }
    } catch (err) {
      toast.error('Failed to toggle status');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this food item?')) return;
    try {
      await foodAPI.delete(id);
      toast.success('Item deleted');
      fetchData();
    } catch (err) {
      toast.error('Failed to delete item');
    }
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      const { data } = await foodAPI.create({
        ...formData,
        price: Number(formData.price),
        originalPrice: Number(formData.originalPrice),
      });
      if (data.success) {
        toast.success('Food item added to menu!');
        setShowAddModal(false);
        fetchData();
      }
    } catch (err) {
      toast.error('Failed to create food item');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminNavbar title="Food & Menu Management" />

        <main className="p-8 space-y-6 flex-1 overflow-y-auto">
          {/* Controls */}
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative max-w-sm w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search food items..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchData()}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="btn-primary text-xs py-2.5 px-5 flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Plus className="w-4 h-4" />
              <span>Add New Dish</span>
            </button>
          </div>

          {/* Table */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-[11px] uppercase font-bold text-slate-400 bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="py-3.5 px-4">Dish Details</th>
                    <th className="py-3.5 px-4">Restaurant</th>
                    <th className="py-3.5 px-4">Price</th>
                    <th className="py-3.5 px-4">Diet Type</th>
                    <th className="py-3.5 px-4">Stock Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {items.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                            <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 block">{item.name}</span>
                            <span className="text-[11px] text-slate-400 line-clamp-1 max-w-[200px]">
                              {item.description}
                            </span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4 font-semibold text-slate-800">
                        {item.restaurant?.name || 'Restaurant'}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-extrabold text-slate-900 font-mono">₹{item.price}</span>
                        {item.originalPrice > item.price && (
                          <span className="text-[10px] text-slate-400 line-through ml-1 font-mono">
                            ₹{item.originalPrice}
                          </span>
                        )}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1 text-[11px] font-bold ${
                          item.isVeg ? 'text-emerald-700' : 'text-rose-700'
                        }`}>
                          <span className={`w-2 h-2 rounded-full ${item.isVeg ? 'bg-emerald-600' : 'bg-rose-600'}`} />
                          <span>{item.isVeg ? 'Pure Veg' : 'Non-Veg'}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          item.isAvailable ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {item.isAvailable ? 'AVAILABLE' : 'OUT OF STOCK'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() => handleToggle(item._id)}
                            className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border transition-colors ${
                              item.isAvailable
                                ? 'border-amber-200 text-amber-700 hover:bg-amber-50'
                                : 'border-emerald-200 text-emerald-700 hover:bg-emerald-50'
                            }`}
                          >
                            {item.isAvailable ? 'Mark Sold Out' : 'Mark Available'}
                          </button>

                          <button
                            onClick={() => handleDelete(item._id)}
                            className="p-1.5 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Add Food Modal */}
          {showAddModal && (
            <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <form onSubmit={handleCreate} className="bg-white rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h3 className="text-lg font-bold text-slate-900">Add New Food Item</h3>
                  <button type="button" onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Dish Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    placeholder="e.g. Special Dum Biryani"
                    className="input-field text-xs"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Description</label>
                  <textarea
                    rows={2}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    placeholder="Ingredients and culinary description"
                    className="input-field text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Price (₹)</label>
                    <input
                      type="number"
                      required
                      value={formData.price}
                      onChange={(e) => setFormData({ ...formData, price: e.target.value })}
                      className="input-field text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Original Price (₹)</label>
                    <input
                      type="number"
                      value={formData.originalPrice}
                      onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                      className="input-field text-xs"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Restaurant</label>
                    <select
                      value={formData.restaurant}
                      onChange={(e) => setFormData({ ...formData, restaurant: e.target.value })}
                      className="input-field text-xs"
                      required
                    >
                      {restaurants.map((r) => (
                        <option key={r._id} value={r._id}>{r.name}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Category</label>
                    <select
                      value={formData.category}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      className="input-field text-xs"
                      required
                    >
                      {categories.map((c) => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Image URL</label>
                  <input
                    type="url"
                    value={formData.image}
                    onChange={(e) => setFormData({ ...formData, image: e.target.value })}
                    className="input-field text-xs"
                  />
                </div>

                <div className="flex items-center gap-6 pt-2">
                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={formData.isVeg}
                      onChange={(e) => setFormData({ ...formData, isVeg: e.target.checked })}
                      className="w-4 h-4 text-primary-500 rounded"
                    />
                    <span>Vegetarian Dish</span>
                  </label>

                  <label className="flex items-center gap-2 cursor-pointer text-xs font-bold text-slate-700">
                    <input
                      type="checkbox"
                      checked={formData.isBestseller}
                      onChange={(e) => setFormData({ ...formData, isBestseller: e.target.checked })}
                      className="w-4 h-4 text-primary-500 rounded"
                    />
                    <span>Mark as Bestseller</span>
                  </label>
                </div>

                <div className="flex gap-2 pt-2">
                  <button type="button" onClick={() => setShowAddModal(false)} className="flex-1 py-3 rounded-xl border border-slate-200 text-xs font-bold">
                    Cancel
                  </button>
                  <button type="submit" className="flex-1 btn-primary text-xs py-3">
                    Add Food Item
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

export default AdminFoodItems;
