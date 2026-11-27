import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  Bike, MapPin, Phone, CheckCircle2, Package, ArrowRight, 
  ShieldCheck, AlertCircle, RefreshCw, ChevronRight, Navigation 
} from 'lucide-react';
import DeliveryNavbar from '../../components/delivery/DeliveryNavbar';
import { deliveryAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const ActiveDelivery = () => {
  const navigate = useNavigate();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  const fetchActive = async () => {
    try {
      setLoading(true);
      const { data } = await deliveryAPI.getActive();
      if (data.success && data.data) {
        setOrder(data.data);
      } else {
        setOrder(null);
      }
    } catch (err) {
      console.error('Error fetching active delivery:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchActive();
    const interval = setInterval(fetchActive, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleUpdateStatus = async (nextStatus) => {
    if (!order) return;
    try {
      setUpdating(true);
      const { data } = await deliveryAPI.updateStatus(order._id, { status: nextStatus });
      if (data.success) {
        toast.success(`Trip status updated: ${nextStatus.replace(/_/g, ' ')}`);
        if (nextStatus === 'delivered') {
          toast.success('Congratulations! Trip completed & payment credited.');
          navigate('/delivery');
        } else {
          fetchActive();
        }
      }
    } catch (err) {
      toast.error('Failed to update status');
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col pb-24 md:pb-8">
        <DeliveryNavbar />
        <div className="max-w-3xl mx-auto px-4 py-16 animate-pulse space-y-4 w-full">
          <div className="h-8 bg-slate-800 rounded w-1/3" />
          <div className="h-64 bg-slate-800 rounded-3xl" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-slate-950 text-white flex flex-col pb-24 md:pb-8">
        <DeliveryNavbar />
        <div className="max-w-md mx-auto px-4 py-24 text-center">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center mx-auto mb-4 text-slate-500">
            <Bike className="w-8 h-8" />
          </div>
          <h2 className="text-xl font-bold text-white mb-2">No Active Trip Right Now</h2>
          <p className="text-xs text-slate-400 mb-6">
            Accept a delivery request from your pending requests to start a new pickup.
          </p>
          <Link
            to="/delivery/requests"
            className="bg-primary-500 hover:bg-primary-600 text-white font-bold text-xs py-3 px-6 rounded-xl inline-block"
          >
            Check Delivery Requests
          </Link>
        </div>
      </div>
    );
  }

  // Next action configuration based on status
  const getNextAction = () => {
    if (order.status === 'assigned') {
      return {
        label: 'Confirm Pickup from Restaurant',
        nextStatus: 'pickedup',
        color: 'from-amber-500 to-orange-600',
        stageDesc: 'Head to restaurant kitchen and verify items'
      };
    }
    if (order.status === 'pickedup') {
      return {
        label: 'Start Trip: Mark Out for Delivery',
        nextStatus: 'out_for_delivery',
        color: 'from-blue-600 to-indigo-600',
        stageDesc: 'Food in thermal delivery bag, en route to customer'
      };
    }
    if (order.status === 'out_for_delivery') {
      return {
        label: 'Mark Order as Delivered ✓',
        nextStatus: 'delivered',
        color: 'from-emerald-600 to-green-600',
        stageDesc: 'Arrived at customer doorstep and hand over meal'
      };
    }
    return null;
  };

  const action = getNextAction();

  return (
    <div className="min-h-screen bg-slate-950 text-white flex flex-col pb-24 md:pb-8">
      <DeliveryNavbar />

      <div className="max-w-3xl mx-auto px-4 py-8 w-full space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between pb-4 border-b border-slate-800">
          <div>
            <span className="text-[10px] font-extrabold uppercase text-primary-400 tracking-wider">Trip in Progress</span>
            <h1 className="text-2xl font-extrabold font-display">Order #{order.orderNumber}</h1>
          </div>
          <span className="bg-primary-500/20 text-primary-300 border border-primary-500/40 text-xs font-mono font-bold px-3 py-1 rounded-full uppercase">
            {order.status.replace(/_/g, ' ')}
          </span>
        </div>

        {/* Step Progression Bar */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Trip Progress</span>
            <span className="text-white font-bold">{action ? action.stageDesc : 'Completed'}</span>
          </div>

          <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
            <div
              className="bg-primary-500 h-2.5 rounded-full transition-all duration-500"
              style={{
                width: order.status === 'assigned' ? '33%' : order.status === 'pickedup' ? '66%' : '100%'
              }}
            />
          </div>

          {/* Primary Action Button */}
          {action && (
            <button
              onClick={() => handleUpdateStatus(action.nextStatus)}
              disabled={updating}
              className={`w-full py-4 rounded-2xl bg-gradient-to-r ${action.color} text-white font-extrabold text-sm shadow-xl transition-all active:scale-95 flex items-center justify-center gap-2 mt-4`}
            >
              <CheckCircle2 className="w-5 h-5" />
              <span>{updating ? 'Updating...' : action.label}</span>
            </button>
          )}
        </div>

        {/* Restaurant Pickup Location */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-orange-500/20 text-orange-400 flex items-center justify-center font-bold text-xs">
                A
              </div>
              <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">Pickup Location</h3>
            </div>
            <a
              href={`tel:${order.restaurant?.phone || '+919820122334'}`}
              className="text-xs text-orange-400 hover:underline flex items-center gap-1 font-bold"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Restaurant</span>
            </a>
          </div>

          <div>
            <h4 className="text-base font-bold text-white">{order.restaurant?.name}</h4>
            <p className="text-xs text-slate-400 mt-1 leading-relaxed">
              {order.restaurant?.address?.street}, {order.restaurant?.address?.area}, {order.restaurant?.address?.city}
            </p>
          </div>
        </div>

        {/* Customer Drop Location */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4 shadow-xl">
          <div className="flex items-center justify-between pb-3 border-b border-slate-800">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold text-xs">
                B
              </div>
              <h3 className="font-extrabold text-sm text-white uppercase tracking-wider">Customer Delivery Address</h3>
            </div>
            <a
              href={`tel:${order.user?.phone || '+919876543210'}`}
              className="text-xs text-emerald-400 hover:underline flex items-center gap-1 font-bold"
            >
              <Phone className="w-3.5 h-3.5" />
              <span>Call Customer ({order.user?.name?.split(' ')[0]})</span>
            </a>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <h4 className="text-base font-bold text-white">{order.deliveryAddress?.label || 'Home'}</h4>
              <span className="text-xs font-bold text-slate-400">{order.user?.name}</span>
            </div>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              {order.deliveryAddress?.fullAddress}
            </p>
            {order.specialInstructions && (
              <div className="bg-slate-950 p-3 rounded-xl border border-slate-800 text-xs text-amber-300 mt-3">
                <strong>Customer Note:</strong> {order.specialInstructions}
              </div>
            )}
          </div>
        </div>

        {/* Order Items to Handover */}
        <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-3 shadow-xl">
          <h3 className="font-extrabold text-sm text-white uppercase tracking-wider pb-2 border-b border-slate-800">
            Order Items ({order.items?.length})
          </h3>
          <div className="space-y-2 text-xs">
            {order.items?.map((item, idx) => (
              <div key={idx} className="flex justify-between items-center text-slate-300">
                <span>{item.quantity} x {item.name}</span>
                <span className="font-mono">₹{item.itemTotal}</span>
              </div>
            ))}
          </div>
          <div className="pt-2 border-t border-slate-800 flex justify-between items-center text-xs">
            <span className="text-slate-400">Collect from Customer:</span>
            <span className="font-extrabold text-white text-sm">
              {order.paymentMethod === 'cod' ? `Collect ₹${order.total} (COD)` : 'Prepaid Online (No Cash to collect)'}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ActiveDelivery;
