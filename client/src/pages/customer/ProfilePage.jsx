import { useState } from 'react';
import { 
  User, Mail, Phone, MapPin, Plus, Trash2, Heart, 
  LogOut, Shield, Check, Save 
} from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { useAuth } from '../../context/AuthContext';
import { authAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const ProfilePage = () => {
  const { user, updateUser, logout } = useAuth();

  const [activeTab, setActiveTab] = useState('profile'); // 'profile', 'addresses', 'favorites'
  const [name, setName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  // Address modal
  const [addresses, setAddresses] = useState(user?.addresses || []);
  const [newAddr, setNewAddr] = useState({
    label: 'Home',
    fullAddress: '',
    landmark: '',
    city: 'Mumbai',
    pincode: '400050'
  });
  const [showAddModal, setShowAddModal] = useState(false);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    try {
      setSaving(true);
      const { data } = await authAPI.updateProfile({ name, phone });
      if (data.success) {
        updateUser({ name, phone });
        toast.success('Profile updated successfully!');
      }
    } catch (err) {
      toast.error('Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

  const handleAddAddress = async (e) => {
    e.preventDefault();
    if (!newAddr.fullAddress.trim()) {
      toast.error('Please enter full address');
      return;
    }
    const updated = [...addresses, newAddr];
    setAddresses(updated);
    try {
      await authAPI.updateProfile({ addresses: updated });
      updateUser({ addresses: updated });
      toast.success('Address saved!');
      setShowAddModal(false);
      setNewAddr({ label: 'Home', fullAddress: '', landmark: '', city: 'Mumbai', pincode: '400050' });
    } catch (err) {
      toast.error('Could not save address');
    }
  };

  const handleDeleteAddress = async (index) => {
    const updated = addresses.filter((_, idx) => idx !== index);
    setAddresses(updated);
    try {
      await authAPI.updateProfile({ addresses: updated });
      updateUser({ addresses: updated });
      toast.success('Address removed');
    } catch (err) {
      toast.error('Failed to delete address');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <div className="page-container py-8 flex-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display mb-8">
          My Account
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Navigation Sidebar */}
          <div className="lg:col-span-3">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
              <div className="flex items-center gap-3 pb-4 border-b border-slate-100">
                <div className="w-12 h-12 rounded-full bg-gradient-to-br from-primary-400 to-primary-600 flex items-center justify-center text-white font-bold text-lg">
                  {user?.name?.charAt(0) || 'U'}
                </div>
                <div>
                  <h3 className="font-bold text-sm text-slate-900">{user?.name}</h3>
                  <p className="text-[11px] text-slate-400 truncate max-w-[140px]">{user?.email}</p>
                </div>
              </div>

              <div className="space-y-1">
                {[
                  { id: 'profile', label: 'Personal Information', icon: User },
                  { id: 'addresses', label: 'Saved Addresses', icon: MapPin },
                ].map((item) => {
                  const Icon = item.icon;
                  return (
                    <button
                      key={item.id}
                      onClick={() => setActiveTab(item.id)}
                      className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-all text-left ${
                        activeTab === item.id
                          ? 'bg-primary-500 text-white shadow-sm'
                          : 'text-slate-600 hover:bg-slate-100'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                      <span>{item.label}</span>
                    </button>
                  );
                })}

                <button
                  onClick={logout}
                  className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors text-left"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>

          {/* Tab Content */}
          <div className="lg:col-span-9">
            {activeTab === 'profile' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200">
                <h2 className="text-xl font-bold text-slate-900 mb-6 pb-3 border-b border-slate-100">
                  Personal Details
                </h2>

                <form onSubmit={handleUpdateProfile} className="space-y-5 max-w-lg">
                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Full Name</label>
                    <input
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input-field text-sm"
                      required
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Email Address</label>
                    <input
                      type="email"
                      value={user?.email || ''}
                      disabled
                      className="input-field text-sm bg-slate-100 text-slate-500 cursor-not-allowed"
                    />
                    <p className="text-[11px] text-slate-400 mt-1">Email cannot be changed.</p>
                  </div>

                  <div>
                    <label className="block text-xs font-bold uppercase text-slate-500 mb-1.5">Phone Number</label>
                    <input
                      type="tel"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98765 43210"
                      className="input-field text-sm"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={saving}
                    className="btn-primary text-xs py-3 px-8 flex items-center gap-2"
                  >
                    <Save className="w-4 h-4" />
                    <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                  </button>
                </form>
              </div>
            )}

            {activeTab === 'addresses' && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200 space-y-6">
                <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                  <h2 className="text-xl font-bold text-slate-900">Saved Addresses</h2>
                  <button
                    onClick={() => setShowAddModal(true)}
                    className="btn-primary text-xs py-2 px-4 flex items-center gap-1.5"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add New Address</span>
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {addresses.map((addr, idx) => (
                    <div
                      key={idx}
                      className="p-5 rounded-2xl border border-slate-200 hover:border-slate-300 bg-slate-50 flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-bold text-xs uppercase px-2 py-0.5 rounded bg-white text-slate-700 border border-slate-200">
                            {addr.label || 'Address'}
                          </span>
                          <button
                            onClick={() => handleDeleteAddress(idx)}
                            className="text-slate-400 hover:text-rose-500 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                        <p className="text-xs text-slate-800 leading-relaxed font-medium">
                          {addr.fullAddress}
                        </p>
                        {addr.landmark && (
                          <p className="text-[11px] text-slate-400 mt-1">Landmark: {addr.landmark}</p>
                        )}
                        <p className="text-[11px] text-slate-500 mt-0.5">{addr.city} - {addr.pincode}</p>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Add Address Modal */}
                {showAddModal && (
                  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
                    <form onSubmit={handleAddAddress} className="bg-white rounded-3xl p-6 max-w-md w-full shadow-2xl space-y-4 animate-scale-in">
                      <h3 className="text-lg font-bold text-slate-900">Add New Address</h3>

                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Label</label>
                        <select
                          value={newAddr.label}
                          onChange={(e) => setNewAddr({ ...newAddr, label: e.target.value })}
                          className="input-field text-xs py-2"
                        >
                          <option value="Home">Home</option>
                          <option value="Work">Work</option>
                          <option value="Other">Other</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Full Address</label>
                        <textarea
                          rows={2}
                          value={newAddr.fullAddress}
                          onChange={(e) => setNewAddr({ ...newAddr, fullAddress: e.target.value })}
                          placeholder="Flat no., building, street name"
                          className="input-field text-xs"
                          required
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Landmark</label>
                        <input
                          type="text"
                          value={newAddr.landmark}
                          onChange={(e) => setNewAddr({ ...newAddr, landmark: e.target.value })}
                          placeholder="Nearby landmark"
                          className="input-field text-xs"
                        />
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">City</label>
                          <input
                            type="text"
                            value={newAddr.city}
                            onChange={(e) => setNewAddr({ ...newAddr, city: e.target.value })}
                            className="input-field text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Pincode</label>
                          <input
                            type="text"
                            value={newAddr.pincode}
                            onChange={(e) => setNewAddr({ ...newAddr, pincode: e.target.value })}
                            className="input-field text-xs"
                          />
                        </div>
                      </div>

                      <div className="flex gap-2 pt-2">
                        <button
                          type="button"
                          onClick={() => setShowAddModal(false)}
                          className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs"
                        >
                          Cancel
                        </button>
                        <button type="submit" className="flex-1 btn-primary text-xs py-2.5">
                          Save Address
                        </button>
                      </div>
                    </form>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default ProfilePage;
