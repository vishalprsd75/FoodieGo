import { useState, useEffect } from 'react';
import { 
  Bike, Search, Plus, Phone, DollarSign, Package, 
  Power, X, Check, Star 
} from 'lucide-react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminNavbar from '../../components/admin/AdminNavbar';
import { adminAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const AdminDeliveryPartners = () => {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchPartners = async () => {
    try {
      setLoading(true);
      const { data } = await adminAPI.getAllPartners({ search });
      if (data.success) {
        setPartners(data.data);
      }
    } catch (err) {
      console.error('Error fetching partners:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPartners();
  }, []);

  const handleToggleStatus = async (id) => {
    try {
      const { data } = await adminAPI.togglePartnerStatus(id);
      if (data.success) {
        toast.success('Rider status updated');
        fetchPartners();
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminNavbar title="Delivery Partner Fleet" />

        <main className="p-8 space-y-6 flex-1 overflow-y-auto">
          {/* Controls */}
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200 flex items-center justify-between">
            <div className="relative max-w-sm w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search riders by name, vehicle or phone..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchPartners()}
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* Table */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-[11px] uppercase font-bold text-slate-400 bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="py-3.5 px-4">Rider Profile</th>
                    <th className="py-3.5 px-4">Vehicle Details</th>
                    <th className="py-3.5 px-4">Live Availability</th>
                    <th className="py-3.5 px-4">Total Deliveries</th>
                    <th className="py-3.5 px-4">Total Earnings</th>
                    <th className="py-3.5 px-4">Account Status</th>
                    <th className="py-3.5 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {partners.map((p) => (
                    <tr key={p._id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-2xl overflow-hidden bg-slate-100 shrink-0">
                            <img
                              src={p.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'}
                              alt={p.name}
                              className="w-full h-full object-cover"
                            />
                          </div>
                          <div>
                            <span className="font-bold text-slate-900 block">{p.name}</span>
                            <span className="text-[11px] text-slate-400">{p.phone || '+91 91234 56789'}</span>
                          </div>
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className="font-mono font-bold text-slate-800 uppercase block">{p.vehicleNumber || 'MH 02 CK 4589'}</span>
                        <span className="text-[10px] text-slate-400 uppercase">{p.vehicleType || 'Bike'}</span>
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          p.isAvailable
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-slate-100 text-slate-600'
                        }`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${p.isAvailable ? 'bg-emerald-600 animate-pulse' : 'bg-slate-400'}`} />
                          <span>{p.isAvailable ? 'ONLINE' : 'OFFLINE'}</span>
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-slate-900">
                        {p.totalDeliveries || 0} trips
                      </td>

                      <td className="py-3.5 px-4 font-extrabold text-emerald-600 font-mono">
                        ₹{(p.totalEarnings || 0).toLocaleString()}
                      </td>

                      <td className="py-3.5 px-4">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                          p.isActive ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                        }`}>
                          {p.isActive ? 'ACTIVE' : 'DEACTIVATED'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <button
                          onClick={() => handleToggleStatus(p._id)}
                          className={`text-[11px] font-bold px-3 py-1.5 rounded-xl border transition-colors ${
                            p.isActive
                              ? 'border-rose-200 text-rose-600 hover:bg-rose-50'
                              : 'border-emerald-200 text-emerald-600 hover:bg-emerald-50'
                          }`}
                        >
                          {p.isActive ? 'Suspend' : 'Activate'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminDeliveryPartners;
