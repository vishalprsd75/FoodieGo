import { useState, useEffect } from 'react';
import { 
  ShoppingBag, Search, Filter, CheckCircle2, Clock, 
  MapPin, Phone, User, Bike, ChevronDown, Check, X, RefreshCw 
} from 'lucide-react';
import AdminSidebar from '../../components/admin/AdminSidebar';
import AdminNavbar from '../../components/admin/AdminNavbar';
import { orderAPI, adminAPI } from '../../utils/api';
import { useSocket } from '../../context/SocketContext';
import toast from 'react-hot-toast';

const STATUS_OPTIONS = [
  'placed', 'confirmed', 'preparing', 'ready', 
  'assigned', 'pickedup', 'out_for_delivery', 'delivered', 'cancelled'
];

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);

  // Filters
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const { socket } = useSocket();

  useEffect(() => {
    if (!socket) return;
    socket.emit('joinAdmin');

    const handleNewOrder = (order) => {
      setOrders((prev) => [order, ...prev.filter(o => o._id !== order._id)]);
      toast.success(`New order received: #${order.orderNumber}`);
    };

    const handleStatusUpdate = (order) => {
      setOrders((prev) => prev.map(o => o._id === order._id ? order : o));
    };

    socket.on('newOrder', handleNewOrder);
    socket.on('orderStatusUpdate', handleStatusUpdate);

    return () => {
      socket.off('newOrder', handleNewOrder);
      socket.off('orderStatusUpdate', handleStatusUpdate);
    };
  }, [socket]);

  const fetchData = async () => {
    try {
      setLoading(true);
      const params = {};
      if (statusFilter !== 'all') params.status = statusFilter;
      if (search) params.search = search;

      const [ordersRes, partnersRes] = await Promise.all([
        orderAPI.getAll(params),
        adminAPI.getAllPartners().catch(() => ({ data: { data: [] } })),
      ]);

      if (ordersRes.data?.data) {
        setOrders(ordersRes.data.data);
      }
      if (partnersRes.data?.data) {
        setPartners(partnersRes.data.data);
      }
    } catch (err) {
      console.error('Error fetching admin orders:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [statusFilter]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchData();
  };

  const handleUpdateStatus = async (orderId, newStatus) => {
    try {
      const { data } = await orderAPI.updateStatus(orderId, { status: newStatus });
      if (data.success) {
        toast.success(`Order status changed to ${newStatus}`);
        fetchData();
      }
    } catch (err) {
      toast.error('Failed to update status');
    }
  };

  const handleAssignPartner = async (orderId, partnerId) => {
    try {
      const { data } = await orderAPI.assignPartner(orderId, { deliveryPartnerId: partnerId });
      if (data.success) {
        toast.success('Delivery partner assigned successfully!');
        fetchData();
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to assign partner');
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-50">
      <AdminSidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <AdminNavbar title="Order Management & Live Dispatch" />

        <main className="p-8 space-y-6 flex-1 overflow-y-auto">
          {/* Controls Bar */}
          <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-200 flex flex-col md:flex-row md:items-center justify-between gap-4">
            {/* Search */}
            <form onSubmit={handleSearchSubmit} className="relative max-w-sm w-full">
              <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Search order #, customer or restaurant..."
                className="w-full pl-10 pr-4 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </form>

            {/* Status Filter */}
            <div className="flex items-center gap-3">
              <span className="text-xs text-slate-500 font-bold">Filter:</span>
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 focus:outline-none focus:ring-2 focus:ring-primary-500"
              >
                <option value="all">All Orders</option>
                {STATUS_OPTIONS.map((st) => (
                  <option key={st} value={st}>
                    {st.replace(/_/g, ' ').toUpperCase()}
                  </option>
                ))}
              </select>

              <button
                onClick={fetchData}
                className="p-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-600 transition-colors"
                title="Refresh"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Orders Table */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs">
                <thead className="text-[11px] uppercase font-bold text-slate-400 bg-slate-50 border-b border-slate-100">
                  <tr>
                    <th className="py-3.5 px-4">Order ID & Date</th>
                    <th className="py-3.5 px-4">Customer Details</th>
                    <th className="py-3.5 px-4">Restaurant</th>
                    <th className="py-3.5 px-4">Total Amount</th>
                    <th className="py-3.5 px-4">Assign Rider</th>
                    <th className="py-3.5 px-4">Current Status</th>
                    <th className="py-3.5 px-4 text-right">Update Progression</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-slate-700">
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="text-center py-12 text-slate-400">
                        No orders matching the criteria.
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => (
                      <tr key={order._id} className="hover:bg-slate-50/70 transition-colors">
                        <td className="py-3.5 px-4">
                          <span className="font-mono font-bold text-slate-900 block">#{order.orderNumber}</span>
                          <span className="text-[10px] text-slate-400">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </span>
                        </td>

                        <td className="py-3.5 px-4">
                          <span className="font-bold text-slate-800 block">{order.user?.name || 'Customer'}</span>
                          <span className="text-[11px] text-slate-400 truncate max-w-[150px] block">
                            {order.deliveryAddress?.fullAddress}
                          </span>
                        </td>

                        <td className="py-3.5 px-4">
                          <span className="font-bold text-slate-800">{order.restaurant?.name}</span>
                          <span className="text-[10px] text-slate-400 block">{order.items?.length} items</span>
                        </td>

                        <td className="py-3.5 px-4">
                          <span className="font-extrabold text-slate-900 block">₹{order.total}</span>
                          <span className="text-[10px] text-slate-400 uppercase">{order.paymentMethod} • {order.paymentStatus}</span>
                        </td>

                        {/* Assign Delivery Partner Dropdown */}
                        <td className="py-3.5 px-4">
                          <select
                            value={order.deliveryPartner?._id || order.deliveryPartner || ''}
                            onChange={(e) => handleAssignPartner(order._id, e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-xl px-2.5 py-1.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-primary-500 max-w-[140px]"
                          >
                            <option value="">-- Assign Rider --</option>
                            {partners.map((p) => (
                              <option key={p._id} value={p._id}>
                                {p.name} ({p.isAvailable ? '🟢' : '⚪'})
                              </option>
                            ))}
                          </select>
                        </td>

                        {/* Status Badge */}
                        <td className="py-3.5 px-4">
                          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${
                            order.status === 'delivered'
                              ? 'bg-emerald-100 text-emerald-800'
                              : order.status === 'cancelled'
                              ? 'bg-rose-100 text-rose-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}>
                            {order.status?.replace(/_/g, ' ')}
                          </span>
                        </td>

                        {/* Admin Progression Quick Buttons */}
                        <td className="py-3.5 px-4 text-right">
                          <div className="flex items-center justify-end gap-1.5">
                            {order.status === 'placed' && (
                              <button
                                onClick={() => handleUpdateStatus(order._id, 'confirmed')}
                                className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-[10px] shadow-sm"
                              >
                                Accept Order
                              </button>
                            )}

                            {order.status === 'confirmed' && (
                              <button
                                onClick={() => handleUpdateStatus(order._id, 'preparing')}
                                className="px-2.5 py-1 rounded-lg bg-amber-500 hover:bg-amber-600 text-white font-bold text-[10px] shadow-sm"
                              >
                                Start Preparing
                              </button>
                            )}

                            {order.status === 'preparing' && (
                              <button
                                onClick={() => handleUpdateStatus(order._id, 'ready')}
                                className="px-2.5 py-1 rounded-lg bg-blue-500 hover:bg-blue-600 text-white font-bold text-[10px] shadow-sm"
                              >
                                Ready for Pickup
                              </button>
                            )}

                            {['placed', 'confirmed', 'preparing'].includes(order.status) && (
                              <button
                                onClick={() => handleUpdateStatus(order._id, 'cancelled')}
                                className="px-2 py-1 rounded-lg border border-rose-200 text-rose-600 hover:bg-rose-50 text-[10px] font-bold"
                              >
                                Cancel
                              </button>
                            )}

                            {order.status === 'delivered' && (
                              <span className="text-[10px] text-emerald-600 font-bold flex items-center gap-1">
                                <CheckCircle2 className="w-3.5 h-3.5" />
                                <span>Completed</span>
                              </span>
                            )}
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default AdminOrders;
