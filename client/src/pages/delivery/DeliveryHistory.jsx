import { useState, useEffect } from 'react';
import { 
  CheckCircle2, Clock, Calendar, DollarSign, MapPin, 
  ArrowLeft, ChevronRight 
} from 'lucide-react';
import DeliveryNavbar from '../../components/delivery/DeliveryNavbar';
import { deliveryAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const DeliveryHistory = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        setLoading(true);
        const { data } = await deliveryAPI.getHistory();
        if (data.success) {
          setHistory(data.data);
        }
      } catch (err) {
        console.error('Error fetching history:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchHistory();
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col pb-24 md:pb-8">
      <DeliveryNavbar />

      <div className="max-w-4xl mx-auto px-4 py-8 w-full space-y-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold font-display">
            Delivery History & Payouts
          </h1>
          <p className="text-xs text-slate-400 mt-1">
            Review completed trips and credited delivery fees
          </p>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 animate-pulse space-y-3">
                <div className="h-6 bg-slate-800 rounded w-1/3" />
                <div className="h-4 bg-slate-800 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : history.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-16 text-center">
            <CheckCircle2 className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <h3 className="font-bold text-white text-base">No Completed Deliveries Yet</h3>
            <p className="text-xs text-slate-400 mt-1">
              Your completed orders and payout settlements will be listed here.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {history.map((order) => (
              <div
                key={order._id}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 hover:border-slate-700 transition-colors"
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div>
                    <span className="font-mono text-sm font-bold text-primary-400">Order #{order.orderNumber}</span>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className="text-base font-extrabold text-emerald-400 font-mono">+₹{order.deliveryEarnings || 50}</span>
                    <span className="block text-[10px] text-slate-400 uppercase font-bold">Credited</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs text-slate-300">
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Restaurant</span>
                    <span className="font-bold text-white">{order.restaurant?.name}</span>
                    <p className="text-slate-400 truncate">{order.restaurant?.address?.area}</p>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[10px] uppercase font-bold">Delivered To</span>
                    <span className="font-bold text-white">{order.deliveryAddress?.label || 'Customer'}</span>
                    <p className="text-slate-400 truncate">{order.deliveryAddress?.fullAddress}</p>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800 flex items-center justify-between text-xs text-slate-400">
                  <div className="flex items-center gap-2">
                    <span className="bg-emerald-500/20 text-emerald-300 px-2.5 py-0.5 rounded-full text-[11px] font-bold">
                      Delivered Successfully
                    </span>
                    <span>•</span>
                    <span>Distance: {order.deliveryDistance || 3.2} km</span>
                  </div>
                  <span>Total Order: ₹{order.total}</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryHistory;
