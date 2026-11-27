import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { 
  MapPin, CreditCard, Banknote, ShieldCheck, ArrowRight, ArrowLeft, 
  CheckCircle2, Clock, Plus, Phone 
} from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { orderAPI } from '../../utils/api';
import toast from 'react-hot-toast';

const CheckoutPage = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { cart, clearCart } = useCart();

  const [selectedAddressIndex, setSelectedAddressIndex] = useState(0);
  const [paymentMethod, setPaymentMethod] = useState('cod'); // 'cod' or 'online'
  const [specialInstructions, setSpecialInstructions] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // New address modal/input
  const [newAddress, setNewAddress] = useState({
    label: 'Home',
    fullAddress: '',
    landmark: '',
    city: 'Mumbai',
    pincode: '400050'
  });
  const [showAddressForm, setShowAddressForm] = useState(false);

  // Fallback default address if user has none
  const addresses = user?.addresses && user.addresses.length > 0 ? user.addresses : [
    {
      label: 'Home',
      fullAddress: 'Flat 402, Sunrise Heights, Linking Road, Bandra West',
      landmark: 'Near Starbucks',
      city: 'Mumbai',
      pincode: '400050'
    }
  ];

  const handlePlaceOrder = async () => {
    if (!cart || !cart.items || cart.items.length === 0) {
      toast.error('Your cart is empty');
      navigate('/cart');
      return;
    }

    try {
      setSubmitting(true);
      const deliveryAddress = addresses[selectedAddressIndex] || addresses[0];

      const orderPayload = {
        restaurantId: cart.restaurant?._id || cart.restaurant,
        deliveryAddress,
        paymentMethod,
        specialInstructions,
        couponCode: cart.couponCode || ''
      };

      const { data } = await orderAPI.create(orderPayload);
      if (data.success) {
        toast.success('Order placed successfully!');
        await clearCart();
        navigate(`/order/${data.data._id}`);
      }
    } catch (err) {
      console.error('Order placement error:', err);
      toast.error(err.response?.data?.message || 'Failed to place order');
    } finally {
      setSubmitting(false);
    }
  };

  if (!cart || !cart.items || cart.items.length === 0) {
    navigate('/cart');
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <div className="page-container py-8 flex-1">
        <Link to="/cart" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-4 transition-colors">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Cart</span>
        </Link>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display mb-8">
          Checkout & Confirmation
        </h1>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Column: Address & Payment */}
          <div className="lg:col-span-8 space-y-6">
            {/* 1. Delivery Address */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-xs">
                    1
                  </div>
                  <h3 className="font-extrabold text-base text-slate-900">Delivery Address</h3>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {addresses.map((addr, idx) => (
                  <div
                    key={idx}
                    onClick={() => setSelectedAddressIndex(idx)}
                    className={`cursor-pointer p-4 rounded-2xl border-2 transition-all flex flex-col justify-between ${
                      selectedAddressIndex === idx
                        ? 'border-primary-500 bg-orange-50/40 shadow-sm'
                        : 'border-slate-200 hover:border-slate-300 bg-white'
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold text-xs uppercase text-slate-700 bg-slate-100 px-2 py-0.5 rounded">
                          {addr.label || 'Home'}
                        </span>
                        {selectedAddressIndex === idx && (
                          <CheckCircle2 className="w-4 h-4 text-primary-500 fill-primary-100" />
                        )}
                      </div>
                      <p className="text-xs text-slate-800 font-medium leading-relaxed">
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
            </div>

            {/* 2. Payment Method */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
              <div className="flex items-center gap-2 pb-3 border-b border-slate-100">
                <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-xs">
                  2
                </div>
                <h3 className="font-extrabold text-base text-slate-900">Select Payment Method</h3>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Cash on Delivery */}
                <div
                  onClick={() => setPaymentMethod('cod')}
                  className={`cursor-pointer p-5 rounded-2xl border-2 transition-all flex items-start gap-4 ${
                    paymentMethod === 'cod'
                      ? 'border-primary-500 bg-orange-50/40 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                    <Banknote className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-sm text-slate-900">Cash on Delivery</h4>
                      {paymentMethod === 'cod' && (
                        <CheckCircle2 className="w-4 h-4 text-primary-500 fill-primary-100" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Pay cash or UPI scan on doorstep when food arrives.
                    </p>
                  </div>
                </div>

                {/* Online Payment (Simulated) */}
                <div
                  onClick={() => setPaymentMethod('online')}
                  className={`cursor-pointer p-5 rounded-2xl border-2 transition-all flex items-start gap-4 ${
                    paymentMethod === 'online'
                      ? 'border-primary-500 bg-orange-50/40 shadow-sm'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="w-10 h-10 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                    <CreditCard className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <h4 className="font-bold text-sm text-slate-900">Online Payment</h4>
                      {paymentMethod === 'online' && (
                        <CheckCircle2 className="w-4 h-4 text-primary-500 fill-primary-100" />
                      )}
                    </div>
                    <p className="text-xs text-slate-500 mt-1">
                      Instant simulated demo payment (UPI, Cards, NetBanking).
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* 3. Delivery Instructions */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-3">
              <h4 className="font-bold text-sm text-slate-900">Special Instructions for Delivery Partner</h4>
              <textarea
                rows={2}
                value={specialInstructions}
                onChange={(e) => setSpecialInstructions(e.target.value)}
                placeholder="e.g. Please do not ring the doorbell, leave package with security guard..."
                className="w-full text-xs p-3.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>

          {/* Right Column: Order Summary */}
          <div className="lg:col-span-4 space-y-6">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
              <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider pb-3 border-b border-slate-100">
                Order Items ({cart.items.reduce((s, i) => s + i.quantity, 0)})
              </h3>

              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                {cart.items.map((item) => (
                  <div key={item._id} className="flex justify-between items-center text-xs">
                    <div className="flex items-center gap-2 truncate">
                      <span className="font-bold text-slate-800">{item.quantity}x</span>
                      <span className="text-slate-700 truncate">{item.foodItem?.name}</span>
                    </div>
                    <span className="font-bold text-slate-900 shrink-0">₹{item.itemTotal}</span>
                  </div>
                ))}
              </div>

              <div className="pt-3 border-t border-slate-100 space-y-2 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Subtotal</span>
                  <span>₹{cart.subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Charge</span>
                  <span>₹{cart.deliveryCharge}</span>
                </div>
                <div className="flex justify-between">
                  <span>Taxes (GST 5%)</span>
                  <span>₹{cart.tax}</span>
                </div>
                {cart.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>Discount</span>
                    <span>-₹{cart.discount}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-slate-100 flex justify-between items-baseline text-base font-extrabold text-slate-900">
                  <span>Total Amount</span>
                  <span className="text-xl text-primary-600">₹{cart.total}</span>
                </div>
              </div>

              <button
                onClick={handlePlaceOrder}
                disabled={submitting}
                className="w-full bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-sm active:scale-95"
              >
                {submitting ? 'Placing Order...' : `Place Order • ₹${cart.total}`}
              </button>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default CheckoutPage;
