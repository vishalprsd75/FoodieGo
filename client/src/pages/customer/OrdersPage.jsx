import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ShoppingBag, Clock, ChevronRight, RotateCcw, Star, 
  MapPin, CheckCircle2, AlertCircle, ArrowRight 
} from 'lucide-react';
import Navbar from '../../components/common/Navbar';
import Footer from '../../components/common/Footer';
import { orderAPI } from '../../utils/api';
import { useCart } from '../../context/CartContext';
import toast from 'react-hot-toast';

const OrdersPage = () => {
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        setLoading(true);
        const { data } = await orderAPI.getMyOrders();
        if (data.success) {
          setOrders(data.data);
        }
      } catch (err) {
        console.error('Error fetching orders:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const handleReorder = async (order) => {
    try {
      if (order.items && order.items.length > 0) {
        // Add first item to cart and direct to restaurant
        const firstItem = order.items[0];
        await addToCart(firstItem.foodItem?._id || firstItem.foodItem, order.restaurant?._id || order.restaurant);
        toast.success('Items added to cart!');
        navigate('/cart');
      }
    } catch (err) {
      toast.error('Could not reorder');
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <Navbar />

      <div className="page-container py-8 flex-1">
        <div className="mb-8">
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 font-display">
            My Orders
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Track past and active food delivery orders
          </p>
        </div>

        {loading ? (
          <div className="space-y-4 max-w-4xl">
            {[1, 2, 3].map((n) => (
              <div key={n} className="bg-white p-6 rounded-3xl border border-slate-200 animate-pulse space-y-3">
                <div className="h-6 bg-slate-200 rounded w-1/3" />
                <div className="h-4 bg-slate-200 rounded w-1/2" />
                <div className="h-4 bg-slate-200 rounded w-1/4" />
              </div>
            ))}
          </div>
        ) : orders.length === 0 ? (
          <div className="bg-white rounded-3xl p-16 text-center max-w-md mx-auto shadow-sm border border-slate-200 my-12">
            <div className="w-20 h-20 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <ShoppingBag className="w-10 h-10" />
            </div>
            <h3 className="text-xl font-bold text-slate-900 mb-2">No orders placed yet</h3>
            <p className="text-slate-500 text-xs mb-6 leading-relaxed">
              When you place an order, it will appear here so you can track it live and reorder anytime!
            </p>
            <Link to="/restaurants" className="btn-primary text-xs py-2.5 px-6 inline-block">
              Order Food Now
            </Link>
          </div>
        ) : (
          <div className="space-y-6 max-w-4xl">
            {orders.map((order) => {
              const isDelivered = order.status === 'delivered';
              const isCancelled = order.status === 'cancelled';
              const isActive = !isDelivered && !isCancelled;

              return (
                <div
                  key={order._id}
                  className="bg-white rounded-3xl p-6 shadow-sm border border-slate-200 hover:border-orange-200 transition-all space-y-4"
                >
                  {/* Top Bar: Restaurant & Status */}
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-2xl bg-orange-50 overflow-hidden shrink-0">
                        <img
                          src={order.restaurant?.image || 'https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=200'}
                          alt={order.restaurant?.name}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div>
                        <h3 className="font-extrabold text-base text-slate-900">{order.restaurant?.name}</h3>
                        <p className="text-xs text-slate-400">Order #{order.orderNumber} • {new Date(order.createdAt).toLocaleDateString()}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider ${
                        isDelivered
                          ? 'bg-emerald-100 text-emerald-800'
                          : isCancelled
                          ? 'bg-rose-100 text-rose-800'
                          : 'bg-amber-100 text-amber-800 animate-pulse'
                      }`}>
                        {order.status.replace(/_/g, ' ')}
                      </span>
                    </div>
                  </div>

                  {/* Items summary */}
                  <div className="text-xs text-slate-700 space-y-1">
                    {order.items?.map((item, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span>{item.quantity} x {item.name}</span>
                        <span className="font-medium text-slate-900">₹{item.itemTotal}</span>
                      </div>
                    ))}
                  </div>

                  {/* Actions & Bill Footer */}
                  <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <span className="text-[11px] text-slate-400 block uppercase font-bold">Total Amount Paid</span>
                      <span className="text-base font-extrabold text-slate-900">₹{order.total}</span>
                      <span className="text-xs text-slate-400 ml-2">via {order.paymentMethod?.toUpperCase()}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <Link
                        to={`/order/${order._id}`}
                        className={`text-xs font-bold px-4 py-2 rounded-xl transition-all flex items-center gap-1.5 ${
                          isActive
                            ? 'bg-primary-500 hover:bg-primary-600 text-white shadow-md'
                            : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                        }`}
                      >
                        <span>{isActive ? 'Track Live Order' : 'Order Details'}</span>
                        <ChevronRight className="w-4 h-4" />
                      </Link>

                      {isDelivered && (
                        <button
                          onClick={() => handleReorder(order)}
                          className="text-xs font-bold text-primary-600 hover:bg-primary-50 px-3 py-2 rounded-xl border border-primary-200 transition-colors flex items-center gap-1"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                          <span>Reorder</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default OrdersPage;
