import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { 
  CheckCircle2, Clock, MapPin, Bike, Phone, ShieldCheck, 
  ArrowLeft, ChefHat, Package, Check, RefreshCw, AlertCircle, 
  HelpCircle, Star, X 
} from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { orderAPI } from '../../utils/api';
import { useSocket } from '../../context/SocketContext';
import toast from 'react-hot-toast';

const STAGES = [
  { key: 'placed', label: 'Order Placed', desc: 'Waiting for restaurant confirmation', icon: CheckCircle2 },
  { key: 'confirmed', label: 'Restaurant Accepted', desc: 'Order accepted by kitchen', icon: ChefHat },
  { key: 'preparing', label: 'Food Being Prepared', desc: 'Chef is preparing your meal', icon: ChefHat },
  { key: 'ready', label: 'Ready for Pickup', desc: 'Food packed and hot', icon: Package },
  { key: 'assigned', label: 'Delivery Partner Assigned', desc: 'Partner on the way to restaurant', icon: Bike },
  { key: 'pickedup', label: 'Picked Up', desc: 'Order picked up from restaurant', icon: Package },
  { key: 'out_for_delivery', label: 'Out for Delivery', desc: 'Rider is on the way to your door', icon: Bike },
  { key: 'delivered', label: 'Delivered', desc: 'Enjoy your delicious meal!', icon: CheckCircle2 },
];

const OrderTrackingPage = () => {
  const { id } = useParams();
  const { socket } = useSocket();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  // Rating modal state
  const [showRatingModal, setShowRatingModal] = useState(false);
  const [ratingVal, setRatingVal] = useState(5);
  const [reviewText, setReviewText] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  const fetchOrder = async (showToast = false) => {
    try {
      if (showToast) setRefreshing(true);
      const { data } = await orderAPI.getById(id);
      if (data.success) {
        setOrder(data.data);
        if (showToast) toast.success('Order status refreshed!');
      }
    } catch (err) {
      console.error('Error fetching order:', err);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    fetchOrder();

    // Polling every 5 seconds for live demo reliability
    const interval = setInterval(() => {
      fetchOrder();
    }, 5000);

    return () => clearInterval(interval);
  }, [id]);

  // Socket.IO real-time listener
  useEffect(() => {
    if (!socket) return;
    socket.emit('joinOrder', id);

    socket.on('orderStatusUpdate', (updatedOrder) => {
      if (updatedOrder._id === id) {
        setOrder(updatedOrder);
        toast.success(`Order update: ${updatedOrder.status.replace(/_/g, ' ')}!`);
      }
    });

    return () => {
      socket.off('orderStatusUpdate');
    };
  }, [socket, id]);

  const handleCancelOrder = async () => {
    const reason = prompt('Please enter cancellation reason:');
    if (!reason) return;
    try {
      const { data } = await orderAPI.cancel(id, { reason });
      if (data.success) {
        toast.success('Order cancelled');
        fetchOrder();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Could not cancel order');
    }
  };

  const handleRateOrder = async (e) => {
    e.preventDefault();
    try {
      setSubmittingReview(true);
      const { data } = await orderAPI.rate(id, { rating: ratingVal, review: reviewText });
      if (data.success) {
        toast.success('Thank you for rating your order!');
        setShowRatingModal(false);
        fetchOrder();
      }
    } catch (err) {
      toast.error('Failed to submit review');
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="page-container py-16 text-center animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-1/3 mx-auto" />
          <div className="h-64 bg-slate-200 rounded-3xl max-w-3xl mx-auto" />
        </div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="page-container py-24 text-center">
          <h2 className="text-xl font-bold text-slate-800">Order not found</h2>
          <Link to="/orders" className="btn-primary mt-4 inline-block">View All Orders</Link>
        </div>
      </div>
    );
  }

  // Determine current stage index
  const stageKeys = STAGES.map(s => s.key);
  const currentStageIndex = stageKeys.indexOf(order.status);
  const isCancelled = order.status === 'cancelled';
  const isDelivered = order.status === 'delivered';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <div className="page-container py-8 flex-1">
        {/* Header navigation & status badge */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
          <div>
            <Link to="/orders" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-2 transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to My Orders</span>
            </Link>
            <div className="flex items-center gap-3">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
                Order #{order.orderNumber}
              </h1>
              <span className={`px-3 py-1 rounded-full text-xs font-extrabold uppercase tracking-wider ${
                isCancelled
                  ? 'bg-rose-100 text-rose-700'
                  : isDelivered
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-amber-100 text-amber-800 animate-pulse'
              }`}>
                {order.status.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-1">
              Placed on {new Date(order.createdAt).toLocaleDateString()} at {new Date(order.createdAt).toLocaleTimeString()}
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchOrder(true)}
              disabled={refreshing}
              className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 transition-all shadow-sm flex items-center gap-1.5 text-xs font-bold"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin text-primary-500' : ''}`} />
              <span>Refresh Status</span>
            </button>

            {['placed', 'confirmed'].includes(order.status) && (
              <button
                onClick={handleCancelOrder}
                className="px-3 py-2 rounded-xl border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-bold transition-colors"
              >
                Cancel Order
              </button>
            )}

            {isDelivered && !order.rating && (
              <button
                onClick={() => setShowRatingModal(true)}
                className="btn-primary text-xs py-2 px-4 flex items-center gap-1.5"
              >
                <Star className="w-3.5 h-3.5" />
                <span>Rate Order</span>
              </button>
            )}
          </div>
        </div>

        {/* Cancelled Banner */}
        {isCancelled && (
          <div className="bg-rose-50 border border-rose-200 rounded-3xl p-6 text-rose-800 mb-8 flex items-center gap-4">
            <AlertCircle className="w-8 h-8 text-rose-600 shrink-0" />
            <div>
              <h3 className="font-bold text-base">This order has been cancelled</h3>
              <p className="text-xs text-rose-600 mt-0.5">
                Reason: {order.cancelReason || 'Cancelled upon request'}. Any online payment has been refunded to your source account.
              </p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Live Progress Stepper */}
          <div className="lg:col-span-8 space-y-6">
            {/* Live Visual Timeline */}
            {!isCancelled && (
              <div className="bg-white rounded-3xl p-6 sm:p-8 shadow-sm border border-slate-200">
                <div className="flex items-center justify-between mb-8 pb-4 border-b border-slate-100">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-2xl bg-orange-100 text-orange-600 flex items-center justify-center">
                      <Clock className="w-6 h-6 animate-pulse" />
                    </div>
                    <div>
                      <p className="text-xs text-slate-400 font-bold uppercase tracking-wider">Estimated Delivery</p>
                      <h3 className="text-xl font-extrabold text-slate-900 font-display">
                        {isDelivered ? 'Delivered' : `~${order.estimatedDeliveryTime} Minutes`}
                      </h3>
                    </div>
                  </div>

                  <span className="text-xs font-bold text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl">
                    Live Real-Time Tracker
                  </span>
                </div>

                {/* 8-Stage Stepper */}
                <div className="relative pl-6 sm:pl-8 space-y-8 before:absolute before:left-3 sm:before:left-4 before:top-3 before:bottom-3 before:w-0.5 before:bg-slate-200">
                  {STAGES.map((stage, idx) => {
                    const isPassed = currentStageIndex >= idx;
                    const isCurrent = currentStageIndex === idx;
                    const Icon = stage.icon;

                    return (
                      <div key={stage.key} className="relative flex items-start gap-4 group">
                        {/* Dot / Icon indicator */}
                        <div className={`absolute -left-6 sm:-left-8 w-6 h-6 sm:w-8 sm:h-8 rounded-full flex items-center justify-center transition-all ${
                          isCurrent
                            ? 'bg-primary-500 text-white ring-4 ring-orange-100 scale-110 shadow-md'
                            : isPassed
                            ? 'bg-emerald-500 text-white'
                            : 'bg-white border-2 border-slate-300 text-slate-300'
                        }`}>
                          {isPassed ? (
                            <Check className="w-3.5 h-3.5 sm:w-4 sm:h-4 stroke-[3]" />
                          ) : (
                            <span className="text-[11px] font-bold">{idx + 1}</span>
                          )}
                        </div>

                        {/* Content */}
                        <div className="flex-1">
                          <div className="flex items-baseline justify-between gap-2">
                            <h4 className={`text-sm sm:text-base font-bold ${
                              isCurrent
                                ? 'text-primary-600'
                                : isPassed
                                ? 'text-slate-800'
                                : 'text-slate-400'
                            }`}>
                              {stage.label}
                            </h4>

                            {isCurrent && (
                              <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded bg-orange-100 text-orange-700 animate-pulse">
                                IN PROGRESS
                              </span>
                            )}
                          </div>
                          <p className="text-xs text-slate-500 mt-0.5">
                            {stage.desc}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Delivery Partner Card */}
            {order.deliveryPartner && (
              <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 rounded-2xl overflow-hidden bg-slate-100 border-2 border-primary-100 shrink-0">
                    <img
                      src={order.deliveryPartner.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150'}
                      alt={order.deliveryPartner.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div>
                    <span className="text-[10px] font-extrabold uppercase text-primary-600 tracking-wider">Your Delivery Partner</span>
                    <h4 className="text-base font-bold text-slate-900">{order.deliveryPartner.name}</h4>
                    <p className="text-xs text-slate-500 flex items-center gap-2 mt-0.5">
                      <span>Vehicle: {order.deliveryPartner.vehicleNumber || 'MH 02 CK 4589'}</span>
                      <span>•</span>
                      <span>{order.deliveryPartner.vehicleType || 'Bike'}</span>
                    </p>
                  </div>
                </div>

                <a
                  href={`tel:${order.deliveryPartner.phone || '+919876543210'}`}
                  className="bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs px-5 py-3 rounded-xl transition-all shadow-md flex items-center gap-2 shrink-0 active:scale-95"
                >
                  <Phone className="w-4 h-4" />
                  <span>Call {order.deliveryPartner.name.split(' ')[0]}</span>
                </a>
              </div>
            )}
          </div>

          {/* Right Column: Order Summary & Address */}
          <div className="lg:col-span-4 space-y-6">
            {/* Restaurant Info */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-3">
              <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-100">
                Restaurant
              </h3>
              <div>
                <h4 className="font-bold text-slate-800 text-base">{order.restaurant?.name}</h4>
                <p className="text-xs text-slate-500 mt-1 flex items-start gap-1">
                  <MapPin className="w-3.5 h-3.5 text-slate-400 mt-0.5 shrink-0" />
                  <span>{order.restaurant?.address?.street}, {order.restaurant?.address?.area}, {order.restaurant?.address?.city}</span>
                </p>
              </div>
            </div>

            {/* Delivery Address */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-3">
              <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-100">
                Delivery Location
              </h3>
              <p className="text-xs text-slate-800 font-semibold">{order.deliveryAddress?.label || 'Home'}</p>
              <p className="text-xs text-slate-600 leading-relaxed">{order.deliveryAddress?.fullAddress}</p>
              <p className="text-xs text-slate-400">{order.deliveryAddress?.city} - {order.deliveryAddress?.pincode}</p>
            </div>

            {/* Items & Payment */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
              <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider pb-2 border-b border-slate-100">
                Order Summary
              </h3>

              <div className="space-y-2 text-xs">
                {order.items?.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-center">
                    <span className="text-slate-700">{item.quantity}x {item.name}</span>
                    <span className="font-bold text-slate-900">₹{item.itemTotal}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-1.5 text-xs text-slate-500">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{order.subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Fee</span>
                  <span>₹{order.deliveryCharge}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxes (5%)</span>
                  <span>₹{order.tax}</span>
                </div>
                {order.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>Discount ({order.couponCode})</span>
                    <span>-₹{order.discount}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-100 flex justify-between items-baseline font-extrabold text-slate-900 text-sm">
                  <span>Total Paid</span>
                  <span className="text-base text-primary-600">₹{order.total}</span>
                </div>
                <div className="pt-1 flex justify-between text-[11px] text-slate-400">
                  <span>Payment Mode</span>
                  <span className="uppercase font-bold text-slate-600">{order.paymentMethod} • {order.paymentStatus}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Rating Modal */}
      {showRatingModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-5 animate-scale-in">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Rate your meal & experience</h3>
              <button onClick={() => setShowRatingModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex justify-center gap-2 py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRatingVal(star)}
                  className="p-1 hover:scale-125 transition-transform"
                >
                  <Star className={`w-8 h-8 ${star <= ratingVal ? 'text-amber-500 fill-amber-500' : 'text-slate-200'}`} />
                </button>
              ))}
            </div>

            <textarea
              rows={3}
              value={reviewText}
              onChange={(e) => setReviewText(e.target.value)}
              placeholder="Tell others what you loved about the food and delivery..."
              className="w-full p-3 text-xs bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
            />

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowRatingModal(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-bold text-xs"
              >
                Skip
              </button>
              <button
                type="button"
                onClick={handleRateOrder}
                disabled={submittingReview}
                className="flex-1 btn-primary text-xs py-2.5"
              >
                {submittingReview ? 'Submitting...' : 'Submit Review'}
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default OrderTrackingPage;
