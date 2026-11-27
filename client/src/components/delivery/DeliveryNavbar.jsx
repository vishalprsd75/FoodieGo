import { Link, useLocation } from 'react-router-dom';
import { 
  Bike, LayoutDashboard, Clock, CheckCircle2, User, 
  Power, Bell 
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { deliveryAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const DeliveryNavbar = () => {
  const { user, updateUser, logout } = useAuth();
  const location = useLocation();

  const handleToggleOnline = async () => {
    try {
      const { data } = await deliveryAPI.toggleAvailability();
      if (data.success) {
        updateUser({ isAvailable: data.data.isAvailable });
        toast.success(data.data.isAvailable ? 'You are now ONLINE' : 'You are now OFFLINE');
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const navLinks = [
    { to: '/delivery', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/delivery/requests', label: 'Requests', icon: Bell },
    { to: '/delivery/active', label: 'Active Trip', icon: Bike },
    { to: '/delivery/history', label: 'History', icon: CheckCircle2 },
    { to: '/delivery/profile', label: 'Profile', icon: User },
  ];

  return (
    <nav className="bg-slate-900 text-white sticky top-0 z-50 shadow-md">
      <div className="max-w-5xl mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          {/* Logo & Role Badge */}
          <Link to="/delivery" className="flex items-center gap-2">
            <div className="w-9 h-9 rounded-xl bg-primary-500 flex items-center justify-center font-bold">
              <Bike className="w-5 h-5 text-white" />
            </div>
            <div>
              <span className="font-extrabold text-base font-display text-white">
                Foodie<span className="text-primary-400">Go</span>
              </span>
              <span className="block text-[10px] font-bold text-primary-400 tracking-wider uppercase">
                Delivery Partner
              </span>
            </div>
          </Link>

          {/* Desktop Links */}
          <div className="hidden md:flex items-center gap-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                    isActive
                      ? 'bg-primary-500 text-white'
                      : 'text-slate-300 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </div>

          {/* Availability Toggle + Logout */}
          <div className="flex items-center gap-3">
            <button
              onClick={handleToggleOnline}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-bold transition-all shadow-sm ${
                user?.isAvailable
                  ? 'bg-emerald-500/20 border border-emerald-500 text-emerald-300 hover:bg-emerald-500/30'
                  : 'bg-rose-500/20 border border-rose-500 text-rose-300 hover:bg-rose-500/30'
              }`}
            >
              <span className={`w-2 h-2 rounded-full ${user?.isAvailable ? 'bg-emerald-400 animate-pulse' : 'bg-rose-400'}`} />
              <span>{user?.isAvailable ? 'Online' : 'Offline'}</span>
            </button>

            <button
              onClick={logout}
              className="p-2 text-slate-400 hover:text-rose-400 hover:bg-slate-800 rounded-xl transition-colors"
              title="Logout"
            >
              <Power className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Bottom Navigation Bar */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 bg-slate-900 border-t border-slate-800 z-50 px-2 py-2 flex items-center justify-around shadow-2xl">
        {navLinks.map((item) => {
          const Icon = item.icon;
          const isActive = location.pathname === item.to;
          return (
            <Link
              key={item.to}
              to={item.to}
              className={`flex flex-col items-center gap-1 py-1 px-3 rounded-xl text-[10px] font-bold transition-colors ${
                isActive ? 'text-primary-400' : 'text-slate-400 hover:text-white'
              }`}
            >
              <Icon className="w-5 h-5" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
};

export default DeliveryNavbar;
