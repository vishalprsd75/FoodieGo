import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  Trash2, Plus, Minus, ArrowRight, ArrowLeft, Tag, ShieldCheck, 
  Sparkles, Check, ShoppingBag, AlertCircle 
} from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

const CartPage = () => {
  const navigate = useNavigate();
  const { cart, loading, updateQuantity, removeItem, clearCart, applyCoupon } = useCart();
  const [couponCode, setCouponCode] = useState('');
  const [applying, setApplying] = useState(false);

  const handleApplyCoupon = async (e) => {
    e.preventDefault();
    if (!couponCode.trim()) return;
    setApplying(true);
    await applyCoupon(couponCode.trim().toUpperCase());
    setApplying(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="page-container py-16 text-center animate-pulse space-y-4">
          <div className="h-8 bg-slate-200 rounded w-1/4 mx-auto" />
          <div className="h-64 bg-slate-200 rounded-2xl max-w-2xl mx-auto" />
        </div>
      </div>
    );
  }

  if (!cart || !cart.items || cart.items.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col">
        <Navbar />
        <div className="page-container py-24 flex-1 flex flex-col items-center justify-center text-center">
          <div className="w-24 h-24 rounded-full bg-orange-100 text-orange-600 flex items-center justify-center mb-6 text-4xl shadow-sm">
            <ShoppingBag className="w-12 h-12" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-900 font-display mb-2">Your Cart is Empty</h2>
          <p className="text-slate-500 text-sm max-w-sm mb-8 leading-relaxed">
            Good food is always just a few clicks away! Discover restaurants and add your favorite dishes.
          </p>
          <Link to="/restaurants" className="btn-primary text-sm py-3 px-8">
            Explore Restaurants
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <div className="page-container py-8 flex-1">
        {/* Title & Clear Cart */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <Link to="/restaurants" className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-500 hover:text-slate-800 mb-2 transition-colors">
              <ArrowLeft className="w-4 h-4" />
              <span>Back to Browsing</span>
            </Link>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
              Review Your Cart
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Ordering from <strong className="text-slate-700">{cart.restaurant?.name || 'Selected Restaurant'}</strong>
            </p>
          </div>

          <button
            onClick={clearCart}
            className="text-xs font-bold text-rose-600 hover:text-rose-700 hover:bg-rose-50 px-3 py-1.5 rounded-xl border border-rose-200 transition-colors flex items-center gap-1"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Clear Cart</span>
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Items List */}
          <div className="lg:col-span-8 space-y-4">
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200">
              <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider mb-4 pb-3 border-b border-slate-100">
                Cart Items ({cart.items.reduce((sum, i) => sum + i.quantity, 0)})
              </h3>

              <div className="divide-y divide-slate-100">
                {cart.items.map((item) => (
                  <div key={item._id} className="py-4 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-xl overflow-hidden bg-slate-100 shrink-0">
                        <img
                          src={item.foodItem?.image || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=200'}
                          alt={item.foodItem?.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={item.foodItem?.isVeg ? 'veg-indicator bg-white' : 'nonveg-indicator bg-white'}>
                            <span className={`w-1.5 h-1.5 rounded-full ${item.foodItem?.isVeg ? 'bg-green-600' : 'bg-red-600'}`} />
                          </span>
                          <h4 className="font-bold text-sm text-slate-900">{item.foodItem?.name}</h4>
                        </div>
                        <p className="text-xs text-slate-500 mt-0.5">₹{item.price} each</p>
                      </div>
                    </div>

                    {/* Quantity + Item Total */}
                    <div className="flex items-center gap-4">
                      <div className="flex items-center gap-2 bg-slate-100 rounded-xl p-1 text-xs font-bold">
                        <button
                          onClick={() => updateQuantity(item._id, item.quantity - 1)}
                          className="p-1 hover:bg-white rounded-lg transition-colors text-slate-700"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span className="w-6 text-center font-mono">{item.quantity}</span>
                        <button
                          onClick={() => updateQuantity(item._id, item.quantity + 1)}
                          className="p-1 hover:bg-white rounded-lg transition-colors text-slate-700"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>

                      <span className="font-extrabold text-sm text-slate-900 w-16 text-right">
                        ₹{item.itemTotal}
                      </span>

                      <button
                        onClick={() => removeItem(item._id)}
                        className="text-slate-400 hover:text-rose-500 p-1 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Delivery Assurance */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 flex items-center gap-3 text-emerald-800 text-xs">
              <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0" />
              <span>
                <strong>FoodieGo Guarantee:</strong> Fresh food packed with tamper-proof seal and temperature-controlled delivery.
              </span>
            </div>
          </div>

          {/* Right: Bill Details & Coupons */}
          <div className="lg:col-span-4 space-y-6">
            {/* Coupon Box */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
              <h3 className="font-bold text-sm text-slate-900 flex items-center gap-2">
                <Tag className="w-4 h-4 text-primary-500" />
                <span>Apply Promo Code</span>
              </h3>

              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <input
                  type="text"
                  placeholder="Enter coupon code"
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-1 uppercase font-mono text-xs px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <button
                  type="submit"
                  disabled={applying || !couponCode.trim()}
                  className="bg-primary-500 hover:bg-primary-600 disabled:opacity-50 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all"
                >
                  {applying ? 'Applying...' : 'Apply'}
                </button>
              </form>

              {/* Sample Quick Coupons */}
              <div className="space-y-2 pt-2 border-t border-slate-100">
                <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider">Available Coupons</p>
                {[
                  { code: 'WELCOME50', desc: '50% OFF (Up to ₹100)' },
                  { code: 'FOODIE20', desc: '20% OFF on all orders' },
                  { code: 'BINGE150', desc: 'Flat ₹150 OFF above ₹799' },
                ].map((c) => (
                  <div
                    key={c.code}
                    onClick={() => setCouponCode(c.code)}
                    className="cursor-pointer bg-slate-50 hover:bg-orange-50/60 p-2.5 rounded-xl border border-dashed border-slate-200 hover:border-orange-300 flex items-center justify-between text-xs transition-colors"
                  >
                    <div>
                      <span className="font-mono font-bold text-primary-600">{c.code}</span>
                      <p className="text-[11px] text-slate-500">{c.desc}</p>
                    </div>
                    <span className="text-[11px] text-primary-500 font-bold">TAP TO USE</span>
                  </div>
                ))}
              </div>

              {cart.couponCode && (
                <div className="bg-emerald-50 text-emerald-700 p-2.5 rounded-xl text-xs font-bold flex items-center justify-between">
                  <span>Coupon {cart.couponCode} Applied!</span>
                  <span>-₹{cart.discount}</span>
                </div>
              )}
            </div>

            {/* Bill Summary */}
            <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 space-y-4">
              <h3 className="font-extrabold text-sm text-slate-900 uppercase tracking-wider pb-3 border-b border-slate-100">
                Bill Summary
              </h3>

              <div className="space-y-2.5 text-xs text-slate-600">
                <div className="flex justify-between">
                  <span>Item Subtotal</span>
                  <span className="font-bold text-slate-800">₹{cart.subtotal}</span>
                </div>
                <div className="flex justify-between">
                  <span>Delivery Partner Fee</span>
                  <span className="font-bold text-slate-800">₹{cart.deliveryCharge}</span>
                </div>
                <div className="flex justify-between">
                  <span>GST & Restaurant Taxes (5%)</span>
                  <span className="font-bold text-slate-800">₹{cart.tax}</span>
                </div>
                {cart.discount > 0 && (
                  <div className="flex justify-between text-emerald-600 font-bold">
                    <span>Discount Applied</span>
                    <span>-₹{cart.discount}</span>
                  </div>
                )}
                <div className="pt-3 border-t border-slate-100 flex justify-between items-baseline text-base font-extrabold text-slate-900">
                  <span>To Pay</span>
                  <span className="text-xl text-primary-600">₹{cart.total}</span>
                </div>
              </div>

              <button
                onClick={() => navigate('/checkout')}
                className="w-full bg-primary-500 hover:bg-primary-600 text-white font-bold py-3.5 px-6 rounded-xl transition-all shadow-md hover:shadow-lg flex items-center justify-center gap-2 text-sm active:scale-95"
              >
                <span>Proceed to Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </div>

      <Footer />
    </div>
  );
};

export default CartPage;
