import { useState } from 'react';
import { 
  User, Bike, Phone, Mail, Award, CheckCircle2, 
  ShieldCheck, Power, Save 
} from 'lucide-react';
import DeliveryNavbar from '../../components/delivery/DeliveryNavbar';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const DeliveryProfile = () => {
  const { user, updateUser, logout } = useAuth();

  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [vehicleType, setVehicleType] = useState(user?.vehicleType || 'bike');
  const [vehicleNumber, setVehicleNumber] = useState(user?.vehicleNumber || 'MH 02 CK 4589');
  const [saving, setSaving] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const { data } = await authAPI.updateProfile({ name, phone, vehicleType, vehicleNumber });
      if (data.success) {
        updateUser({ name, phone, vehicleType, vehicleNumber });
        toast.success('Rider profile updated!');
      }
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col pb-24 md:pb-8">
      <DeliveryNavbar />

      <div className="max-w-3xl mx-auto px-4 py-8 w-full space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display">
            Delivery Partner Profile
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Manage your personal contact information and delivery vehicle details
          </p>
        </div>

        {/* Partner badge card */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-800 border-2 border-primary-500 shrink-0">
            <img
              src={user?.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'}
              alt={user?.name}
              className="w-full h-full object-cover"
            />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-lg font-bold text-white">{user?.name}</h3>
              <span className="bg-emerald-500/20 text-emerald-300 text-[10px] font-bold px-2 py-0.5 rounded-full">
                VERIFIED PARTNER
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">{user?.email}</p>
            <p className="text-xs text-primary-400 font-bold mt-1">
              ⭐ 4.9 Rating • {user?.totalDeliveries || 168} Lifetime Deliveries
            </p>
          </div>
        </div>

        {/* Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 sm:p-8 space-y-6 shadow-xl">
          <h3 className="font-extrabold text-base text-white pb-3 border-b border-slate-800">
            Account & Vehicle Settings
          </h3>

          <form onSubmit={handleSave} className="space-y-4">
            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Full Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Phone Number</label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Vehicle Type</label>
                <select
                  value={vehicleType}
                  onChange={(e) => setVehicleType(e.target.value)}
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:ring-2 focus:ring-primary-500"
                >
                  <option value="bike">Motorcycle / Bike</option>
                  <option value="scooter">Scooter / Scooty</option>
                  <option value="bicycle">Electric Bicycle</option>
                  <option value="car">Car / Van</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase text-slate-400 mb-1.5">Vehicle Registration Number</label>
                <input
                  type="text"
                  value={vehicleNumber}
                  onChange={(e) => setVehicleNumber(e.target.value)}
                  placeholder="e.g. MH 02 CK 4589"
                  className="w-full px-4 py-3 bg-slate-800 border border-slate-700 rounded-xl text-xs text-white uppercase font-mono focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
              </div>
            </div>

            <div className="pt-4 flex items-center justify-between">
              <button
                type="submit"
                disabled={saving}
                className="bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs py-3 px-8 rounded-xl transition-all shadow-md active:scale-95 flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                <span>{saving ? 'Saving...' : 'Save Profile Changes'}</span>
              </button>

              <button
                type="button"
                onClick={logout}
                className="px-4 py-3 text-rose-400 hover:bg-rose-500/10 rounded-xl text-xs font-bold transition-colors flex items-center gap-1.5"
              >
                <Power className="w-4 h-4" />
                <span>Sign Out</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default DeliveryProfile;
