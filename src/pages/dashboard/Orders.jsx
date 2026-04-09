import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { Clock, User, Loader2, Mail } from 'lucide-react';

const Orders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  // 🔄 Fetch all orders for the manager feed
  const fetchOrders = async () => {
    try {
      const res = await api.get('/orders/all');
      setOrders(res.data);
    } catch (err) {
      console.error("Failed to fetch orders:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { 
    fetchOrders(); 
  }, []);

  // 🎯 Update Order Status via PATCH request
  const updateStatus = async (orderId, newStatus) => {
    try {
      // We use the ID string directly in the URL
      await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      
      // Update local state so the UI changes immediately
      setOrders(prev => prev.map(o => {
        const currentId = o._id || o.id;
        return currentId === orderId ? { ...o, status: newStatus } : o;
      }));
    } catch (err) {
      console.error("Update error:", err.response?.data);
      alert(err.response?.data?.detail || "Status update failed.");
    }
  };

  if (loading) return (
    <div className="h-screen flex items-center justify-center bg-slate-50">
      <Loader2 className="animate-spin text-indigo-600" size={40} />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-8">
      <div className="mb-10">
        <h1 className="text-4xl font-black text-slate-900 tracking-tight">Orders Feed</h1>
        <p className="text-slate-500 font-medium">Manage logistics and update customer tracking information.</p>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100 font-black text-slate-400 text-[10px] uppercase tracking-widest">
              <th className="px-8 py-5">Order Info</th>
              <th className="px-8 py-5">Customer Details</th>
              <th className="px-8 py-5">Items</th>
              <th className="px-8 py-5">Status Update</th>
              <th className="px-8 py-5 text-right">Revenue</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {orders.map((order) => {
              const orderId = order._id || order.id;
              
              return (
                <tr key={orderId} className="hover:bg-indigo-50/30 transition-all group">
                  <td className="px-8 py-6">
                    <div className="flex items-center gap-3">
                      <div className="p-3 bg-white border border-slate-100 text-indigo-600 rounded-2xl group-hover:scale-110 transition-transform">
                        <Clock size={18} />
                      </div>
                      <div>
                        <p className="font-bold text-slate-900 text-sm">#{orderId.slice(-6).toUpperCase()}</p>
                        <p className="text-[10px] text-slate-400 font-bold">
                          {new Date(order.created_at).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' })}
                        </p>
                      </div>
                    </div>
                  </td>
                  
                  <td className="px-8 py-6">
                    <div className="flex flex-col">
                      <div className="flex items-center gap-2 text-slate-900 font-bold text-sm">
                        <User size={14} className="text-indigo-500" /> {order.customer_name}
                      </div>
                      <div className="flex items-center gap-2 text-[10px] text-slate-400 font-medium ml-5">
                        <Mail size={10} /> {order.customer_email}
                      </div>
                    </div>
                  </td>

                  <td className="px-8 py-6">
                    <div className="space-y-1">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="text-xs font-medium text-slate-500">
                          {item.quantity}x <span className="text-slate-900 font-bold">{item.name}</span>
                        </div>
                      ))}
                    </div>
                  </td>

                  <td className="px-8 py-6">
                    <select 
                      value={order.status || "Pending"}
                      onChange={(e) => updateStatus(orderId, e.target.value)}
                      className={`text-[10px] font-black uppercase px-4 py-2 rounded-xl border-0 cursor-pointer shadow-sm focus:ring-2 focus:ring-indigo-500 transition-all ${
                        order.status === 'Delivered' ? 'bg-emerald-100 text-emerald-600' : 
                        order.status === 'Shipped' ? 'bg-blue-100 text-blue-600' : 
                        order.status === 'Out for Delivery' ? 'bg-amber-100 text-amber-600' : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      <option value="Pending">🕒 Pending</option>
                      <option value="Shipped">📦 Shipped</option>
                      <option value="Out for Delivery">🚚 Out for Delivery</option>
                      <option value="Delivered">✅ Delivered</option>
                    </select>
                  </td>

                  <td className="px-8 py-6 text-right font-black text-indigo-600 text-lg">
                    ${order.total_amount.toFixed(2)}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        
        {orders.length === 0 && (
          <div className="py-20 text-center text-slate-300 font-bold italic">
            No customer orders available yet.
          </div>
        )}
      </div>
    </div>
  );
};

export default Orders;