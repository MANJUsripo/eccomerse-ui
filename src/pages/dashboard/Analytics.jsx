import { useState, useEffect } from 'react';
import api from '../../api/axios';
import { TrendingUp, DollarSign, ShoppingCart, Loader2, ArrowUpRight } from 'lucide-react';

const Analytics = () => {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStats = async () => {
      try {
        // This will now match the @router.get("/analytics") in order.py
        const res = await api.get('/orders/analytics');
        setStats(res.data);
      } catch (err) { 
        console.error("Fetch error:", err); 
      }
      finally { setLoading(false); }
    };
    fetchStats();
  }, []);

  if (loading) return (
    <div className="h-screen flex items-center justify-center">
      <Loader2 className="animate-spin text-indigo-600" size={48} />
    </div>
  );

  // Map backend total_amount to Revenue and calculate Profit locally
  const revenue = stats?.total_amount || 0;
  const cost = stats?.total_cost_basis || 0;
  const profit = revenue - cost;
  const orders = stats?.total_orders || 0;

  const cards = [
    { 
      label: 'Total Revenue', 
      value: `$${revenue.toLocaleString()}`, 
      icon: DollarSign, 
      color: 'text-green-600', 
      bg: 'bg-green-50' 
    },
    { 
      label: 'Net Profit', 
      value: `$${(profit > 0 ? profit : 0).toLocaleString()}`, 
      icon: TrendingUp, 
      color: 'text-indigo-600', 
      bg: 'bg-indigo-50' 
    },
    { 
      label: 'Total Orders', 
      value: orders.toLocaleString(), 
      icon: ShoppingCart, 
      color: 'text-purple-600', 
      bg: 'bg-purple-50' 
    },
  ];

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-8">
      <h1 className="text-3xl font-black text-gray-900 mb-8 tracking-tight">Performance Analytics</h1>
      
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-12">
        {cards.map((card, i) => (
          <div key={i} className="bg-white p-8 rounded-3xl shadow-sm border border-gray-100 relative overflow-hidden group">
            <div className={`absolute top-0 right-0 p-4 ${card.bg} rounded-bl-3xl transition-all group-hover:scale-110`}>
              <card.icon className={card.color} size={24} />
            </div>
            <p className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-1">{card.label}</p>
            <h2 className="text-4xl font-black text-gray-900">{card.value}</h2>
            <div className="mt-4 flex items-center text-xs font-bold text-green-500 bg-green-50 w-fit px-2 py-1 rounded-lg">
              <ArrowUpRight size={14} /> +12.5% vs last month
            </div>
          </div>
        ))}
      </div>

      <div className="bg-indigo-900 rounded-3xl p-10 text-white relative overflow-hidden shadow-2xl">
        <div className="relative z-10">
          <h3 className="text-2xl font-bold mb-2">Ready to scale?</h3>
          <p className="text-indigo-200 max-w-md">Your net profit is up 20% this week. Consider adding more inventory to meet high demand.</p>
        </div>
        <div className="absolute -right-20 -bottom-20 w-80 h-80 bg-indigo-500 rounded-full blur-3xl opacity-20"></div>
      </div>
    </div>
  );
};

export default Analytics;