import { useState, useEffect } from 'react';
import api from '../api/axios';
import { Package, Clock, CheckCircle, Truck, Box } from 'lucide-react';

const MyOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchMyOrders = async () => {
      try {
        const res = await api.get('/orders/my-orders');
        setOrders(res.data);
      } finally {
        setLoading(false);
      }
    };
    fetchMyOrders();
  }, []);

  const getStatusStep = (status) => {
    const steps = { "Pending": 1, "Shipped": 2, "Out for Delivery": 3, "Delivered": 4 };
    return steps[status] || 1;
  };

  if (loading) return <div className="p-20 text-center font-bold">Loading your history...</div>;

  return (
    <div className="max-w-4xl mx-auto p-6 lg:p-12">
      <h1 className="text-4xl font-black text-slate-900 mb-10 tracking-tight">My Purchases</h1>
      <div className="space-y-8">
        {orders.map(order => (
          <div key={order._id || order.id} className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-xl shadow-slate-200/50">
            <div className="flex justify-between items-start mb-8">
              <div>
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Order ID</p>
                <p className="font-bold text-slate-900">#{(order._id || order.id).slice(-8).toUpperCase()}</p>
              </div>
              <div className="text-right">
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Total Paid</p>
                <p className="font-black text-indigo-600 text-xl">${order.total_amount.toFixed(2)}</p>
              </div>
            </div>

            {/* 🎯 Visual Progress Tracker */}
            <div className="flex justify-between items-center relative mb-10 px-2">
              <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-slate-100 -z-10" />
              <div className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-indigo-600 -z-10 transition-all duration-1000" 
                   style={{ width: `${((getStatusStep(order.status) - 1) / 3) * 100}%` }} />
              
              {[ {s: 'Pending', i: Clock}, {s: 'Shipped', i: Box}, {s: 'Out for Delivery', i: Truck}, {s: 'Delivered', i: CheckCircle} ].map((step, idx) => (
                <div key={idx} className="flex flex-col items-center gap-2">
                  <div className={`p-3 rounded-full border-4 border-white shadow-md ${getStatusStep(order.status) >= idx + 1 ? 'bg-indigo-600 text-white' : 'bg-white text-slate-300'}`}>
                    <step.i size={18} />
                  </div>
                  <span className={`text-[8px] font-black uppercase tracking-tighter ${getStatusStep(order.status) >= idx + 1 ? 'text-indigo-600' : 'text-slate-300'}`}>{step.s}</span>
                </div>
              ))}
            </div>

            <div className="bg-slate-50 p-6 rounded-2xl">
              {order.items.map((item, i) => (
                <div key={i} className="flex justify-between text-sm font-bold text-slate-600">
                  <span>{item.quantity}x {item.name}</span>
                  <span>${(item.price * item.quantity).toFixed(2)}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
        {orders.length === 0 && <p className="text-center py-20 font-black text-slate-300 italic">You haven't ordered anything yet!</p>}
      </div>
    </div>
  );
};

export default MyOrders;