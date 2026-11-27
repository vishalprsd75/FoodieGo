import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Bike, MapPin, Clock, DollarSign, ArrowRight, Check, X, 
  RefreshCw, Navigation 
} from 'lucide-react';
import DeliveryNavbar from '../../components/delivery/DeliveryNavbar';
import { deliveryAPI } from '../../utils/api';
import { useSocket } from '../../context/SocketContext';
import toast from 'react-hot-toast';

const DeliveryRequests = () => {
  const navigate = useNavigate();
  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const { socket } = useSocket();

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const { data } = await deliveryAPI.getPending();
      if (data.success) {
        setRequests(data.data);
      }
    } catch (err) {
      console.error('Error fetching requests:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
    const interval = setInterval(fetchRequests, 6000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (!socket) return;
    socket.emit('joinDelivery');
    const handleUpdate = () => {
      fetchRequests();
    };
    socket.on('orderStatusUpdate', handleUpdate);
    socket.on('deliveryUpdate', handleUpdate);
    return () => {
      socket.off('orderStatusUpdate', handleUpdate);
      socket.off('deliveryUpdate', handleUpdate);
    };
  }, [socket]);

  const handleAccept = async (orderId) => {
    try {
      setActionLoading(orderId);
      const { data } = await deliveryAPI.accept(orderId);
      if (data.success) {
        toast.success('Order accepted! Proceed to restaurant for pickup.');
        navigate('/delivery/active');
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not accept order');
    } finally {
      setActionLoading(null);
    }
  };

  const handleReject = async (orderId) => {
    try {
      setActionLoading(orderId);
      await deliveryAPI.reject(orderId);
      toast.success('Request rejected');
      fetchRequests();
    } catch (err) {
      toast.error('Could not reject request');
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col pb-24 md:pb-8">
      <DeliveryNavbar />

      <div className="max-w-4xl mx-auto px-4 py-8 w-full space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold font-display">
              Delivery Requests
            </h1>
            <p className="text-xs text-slate-400 mt-1">
              Accept orders near your current location
            </p>
          </div>

          <button
            onClick={fetchRequests}
            className="p-2.5 rounded-xl bg-slate-900 border border-slate-800 hover:bg-slate-800 text-xs font-bold flex items-center gap-2"
          >
            <RefreshCw className="w-3.5 h-3.5 text-primary-400" />
            <span>Refresh</span>
          </button>
        </div>

        {loading ? (
          <div className="space-y-4">
            {[1, 2].map((n) => (
              <div key={n} className="bg-slate-900 border border-slate-800 rounded-3xl p-6 animate-pulse space-y-3">
                <div className="h-6 bg-slate-800 rounded w-1/3" />
                <div className="h-4 bg-slate-800 rounded w-2/3" />
              </div>
            ))}
          </div>
        ) : requests.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-16 text-center my-8">
            <div className="w-16 h-16 rounded-2xl bg-orange-500/10 text-orange-400 flex items-center justify-center mx-auto mb-4">
              <Bike className="w-8 h-8" />
            </div>
            <h3 className="text-lg font-bold text-white mb-1">No Pending Requests</h3>
            <p className="text-xs text-slate-400 max-w-sm mx-auto mb-4">
              You’re all caught up! Make sure your status is set to ONLINE to receive incoming delivery dispatches.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {requests.map((order) => (
              <div
                key={order._id}
                className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-5 hover:border-orange-500/40 transition-colors shadow-xl"
              >
                {/* Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-primary-400">Order #{order.orderNumber}</span>
                    <span className="text-slate-500">•</span>
                    <span className="text-xs text-slate-400">{order.items?.length} items</span>
                  </div>
                  <div className="bg-emerald-500/10 text-emerald-400 font-extrabold text-xs px-3 py-1 rounded-xl">
                    Earn ₹{order.deliveryEarnings || 50}
                  </div>
                </div>

                {/* Pickup and Drop Route */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Pickup */}
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-orange-400 tracking-wider">Pickup From</span>
                    <h4 className="font-bold text-sm text-white truncate">{order.restaurant?.name}</h4>
                    <p className="text-xs text-slate-400 truncate flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      <span>{order.restaurant?.address?.area}, {order.restaurant?.address?.city}</span>
                    </p>
                  </div>

                  {/* Drop */}
                  <div className="bg-slate-950 p-4 rounded-2xl border border-slate-800/80 space-y-1">
                    <span className="text-[10px] font-bold uppercase text-emerald-400 tracking-wider">Deliver To</span>
                    <h4 className="font-bold text-sm text-white truncate">{order.deliveryAddress?.label || 'Customer'}</h4>
                    <p className="text-xs text-slate-400 truncate flex items-center gap-1">
                      <Navigation className="w-3.5 h-3.5 text-slate-500" />
                      <span>{order.deliveryAddress?.fullAddress}</span>
                    </p>
                  </div>
                </div>

                {/* Trip Metrics */}
                <div className="flex items-center justify-between text-xs text-slate-400 pt-1">
                  <span>Distance: ~{order.deliveryDistance || 3.2} km</span>
                  <span>Est. Time: ~{order.estimatedDeliveryTime || 25} mins</span>
                  <span className="uppercase font-bold text-slate-300">Payment: {order.paymentMethod}</span>
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => handleReject(order._id)}
                    disabled={actionLoading === order._id}
                    className="flex-1 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs transition-colors flex items-center justify-center gap-1.5"
                  >
                    <X className="w-4 h-4 text-rose-400" />
                    <span>Decline</span>
                  </button>
                  <button
                    onClick={() => handleAccept(order._id)}
                    disabled={actionLoading === order._id}
                    className="flex-1 py-3 rounded-xl bg-gradient-to-r from-primary-500 to-primary-600 hover:from-primary-600 hover:to-primary-700 text-white font-extrabold text-xs transition-all shadow-lg flex items-center justify-center gap-1.5 active:scale-95"
                  >
                    <Check className="w-4 h-4" />
                    <span>{actionLoading === order._id ? 'Accepting...' : 'Accept Delivery'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};

export default DeliveryRequests;
