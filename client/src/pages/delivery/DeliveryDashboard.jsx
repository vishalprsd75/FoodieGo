import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { 
  Bike, DollarSign, Package, CheckCircle2, Clock, ArrowRight, 
  TrendingUp, MapPin, AlertCircle, RefreshCw 
} from 'lucide-react';
import DeliveryNavbar from '../../components/delivery/DeliveryNavbar';
import { deliveryAPI } from '../../utils/api';
import { useAuth } from '../../context/AuthContext';
import { 
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid 
} from 'recharts';
import toast from 'react-hot-toast';

const DeliveryDashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    todayEarnings: 450,
    totalDeliveries: user?.totalDeliveries || 168,
    pendingRequests: 0,
    completedToday: 4,
    weeklyData: [
      { day: 'Mon', earnings: 620 },
      { day: 'Tue', earnings: 780 },
      { day: 'Wed', earnings: 540 },
      { day: 'Thu', earnings: 920 },
      { day: 'Fri', earnings: 1150 },
      { day: 'Sat', earnings: 1420 },
      { day: 'Sun', earnings: 980 },
    ]
  });

  const [activeDelivery, setActiveDelivery] = useState(null);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const [dashRes, activeRes, pendingRes] = await Promise.all([
        deliveryAPI.getDashboard().catch(() => ({ data: { data: {} } })),
        deliveryAPI.getActive().catch(() => ({ data: { data: null } })),
        deliveryAPI.getPending().catch(() => ({ data: { data: [] } })),
      ]);

      if (dashRes.data?.data) {
        setStats(prev => ({ ...prev, ...dashRes.data.data }));
      }
      if (activeRes.data?.data) {
        setActiveDelivery(activeRes.data.data);
      }
      if (pendingRes.data?.data) {
        setPendingRequests(pendingRes.data.data);
      }
    } catch (err) {
      console.error('Error loading delivery dashboard:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col pb-24 md:pb-8">
      <DeliveryNavbar />

      <div className="max-w-5xl mx-auto px-4 py-8 w-full space-y-6">
        {/* Welcome Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-primary-400">Rider Console</span>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display">
              Hello, {user?.name?.split(' ')[0]} 👋
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Vehicle: {user?.vehicleNumber || 'MH 02 CK 4589'} ({user?.vehicleType || 'Bike'})
            </p>
          </div>

          <button
            onClick={fetchDashboardData}
            className="self-start sm:self-auto p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-slate-300 text-xs font-bold flex items-center gap-2 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5 text-primary-400" />
            <span>Refresh Trips</span>
          </button>
        </div>

        {/* Active Trip Banner if currently on a delivery */}
        {activeDelivery && (
          <div className="bg-gradient-to-r from-orange-600 to-amber-600 rounded-3xl p-6 text-white shadow-xl space-y-4 animate-slide-down">
            <div className="flex items-center justify-between">
              <span className="bg-white/20 backdrop-blur-sm text-white font-mono font-bold text-xs px-3 py-1 rounded-full uppercase tracking-wider flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                <span>Active Delivery in Progress</span>
              </span>
              <span className="text-sm font-extrabold uppercase">
                {activeDelivery.status?.replace(/_/g, ' ')}
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <p className="text-xs text-orange-200">Pickup Restaurant</p>
                <h4 className="font-extrabold text-lg">{activeDelivery.restaurant?.name}</h4>
                <p className="text-xs text-orange-100 truncate">{activeDelivery.restaurant?.address?.area}</p>
              </div>
              <div>
                <p className="text-xs text-orange-200">Customer Drop Location</p>
                <h4 className="font-extrabold text-lg">{activeDelivery.deliveryAddress?.label || 'Customer Home'}</h4>
                <p className="text-xs text-orange-100 truncate">{activeDelivery.deliveryAddress?.fullAddress}</p>
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-white/20">
              <span className="font-extrabold text-sm">Trip Earning: ₹{activeDelivery.deliveryEarnings || 50}</span>
              <Link
                to="/delivery/active"
                className="bg-white text-slate-950 hover:bg-orange-50 font-extrabold text-xs px-5 py-2.5 rounded-xl shadow transition-transform active:scale-95 flex items-center gap-1.5"
              >
                <span>Manage Trip Details</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        )}

        {/* 4 Stat Cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
              <DollarSign className="w-5 h-5" />
            </div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Today's Earnings</p>
            <h3 className="text-2xl font-extrabold font-display text-white">₹{stats.todayEarnings || 450}</h3>
            <span className="text-[10px] text-emerald-400 flex items-center gap-1">
              <TrendingUp className="w-3 h-3" />
              <span>+18% from yesterday</span>
            </span>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-blue-500/20 text-blue-400 flex items-center justify-center">
              <Package className="w-5 h-5" />
            </div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Completed Today</p>
            <h3 className="text-2xl font-extrabold font-display text-white">{stats.completedToday || 4}</h3>
            <span className="text-[10px] text-slate-400">Total: {user?.totalDeliveries || stats.totalDeliveries || 168}</span>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 text-amber-400 flex items-center justify-center">
              <Clock className="w-5 h-5" />
            </div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Available Requests</p>
            <h3 className="text-2xl font-extrabold font-display text-white">{pendingRequests.length}</h3>
            <Link to="/delivery/requests" className="text-[10px] text-primary-400 hover:underline block">
              View pending trips →
            </Link>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-5 space-y-2">
            <div className="w-10 h-10 rounded-2xl bg-purple-500/20 text-purple-400 flex items-center justify-center">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Partner Rating</p>
            <h3 className="text-2xl font-extrabold font-display text-white">4.9 ★</h3>
            <span className="text-[10px] text-purple-400">Top 5% Partner</span>
          </div>
        </div>

        {/* Weekly Earnings Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div>
              <h3 className="font-extrabold text-base text-white">Weekly Earnings Breakdown</h3>
              <p className="text-xs text-slate-400">Calculated delivery incentives and surge bonuses</p>
            </div>
            <span className="text-xs font-mono font-extrabold text-primary-400 bg-primary-500/10 px-3 py-1 rounded-xl">
              This Week: ₹6,440
            </span>
          </div>

          <div className="h-56 w-full pt-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stats.weeklyData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                <XAxis dataKey="day" stroke="#64748b" fontSize={11} tickLine={false} />
                <YAxis stroke="#64748b" fontSize={11} tickLine={false} tickFormatter={(val) => `₹${val}`} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0f172a', borderColor: '#334155', borderRadius: '12px' }}
                  formatter={(val) => [`₹${val}`, 'Earnings']}
                />
                <Bar dataKey="earnings" fill="#f97316" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Links */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Link
            to="/delivery/requests"
            className="bg-slate-900 hover:bg-slate-800/80 p-5 rounded-2xl border border-slate-800 flex items-center justify-between transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-orange-500/20 text-orange-400 flex items-center justify-center">
                <Bike className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-white group-hover:text-primary-400 transition-colors">Incoming Delivery Requests</h4>
                <p className="text-xs text-slate-400">{pendingRequests.length} available around your zone</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-primary-400 group-hover:translate-x-1 transition-all" />
          </Link>

          <Link
            to="/delivery/history"
            className="bg-slate-900 hover:bg-slate-800/80 p-5 rounded-2xl border border-slate-800 flex items-center justify-between transition-colors group"
          >
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm text-white group-hover:text-emerald-400 transition-colors">Completed Trips & Payouts</h4>
                <p className="text-xs text-slate-400">View payout history and statements</p>
              </div>
            </div>
            <ArrowRight className="w-5 h-5 text-slate-500 group-hover:text-emerald-400 group-hover:translate-x-1 transition-all" />
          </Link>
        </div>
      </div>
    </div>
  );
};

export default DeliveryDashboard;
