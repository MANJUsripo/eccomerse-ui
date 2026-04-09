import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext'; 
import { useCart } from '../context/CartContext'; 
import { ShoppingCart, Settings, Info, Package, Loader2, CheckCircle, Wifi, WifiOff } from 'lucide-react';

const Home = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOnline, setIsOnline] = useState(false); // 🎯 Track server status
  const [addedId, setAddedId] = useState(null); 
  const { user } = useAuth();
  const { addToCart } = useCart(); 

  const BACKEND_URL = 'http://127.0.0.1:8000';

  // Function to check if backend is alive
  const checkStatus = async () => {
    try {
      await api.get('/products/');
      setIsOnline(true);
    } catch (err) {
      setIsOnline(false);
    }
  };

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        const res = await api.get('/products/');
        setProducts(res.data);
        setIsOnline(true);
      } catch (err) {
        console.error("Failed to fetch catalog:", err);
        setIsOnline(false);
      } finally {
        setLoading(false);
      }
    };

    fetchProducts();
    // Re-check server status every 20 seconds
    const interval = setInterval(checkStatus, 20000);
    return () => clearInterval(interval);
  }, []);

  const handleAddToCart = (product) => {
    addToCart(product);
    setAddedId(product._id || product.id);
    setTimeout(() => setAddedId(null), 2000); 
  };

  if (loading) {
    return (
      <div className="h-96 flex flex-col items-center justify-center">
        <Loader2 className="animate-spin text-indigo-600 mb-4" size={40} />
        <p className="text-slate-400 font-bold uppercase tracking-widest text-xs">Loading Catalog...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-8">
      <div className="flex justify-between items-end mb-12">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Global Catalog</h1>
          <p className="text-slate-500 font-medium mt-2">Explore our premium selection.</p>
        </div>
        
        {/* 🎯 DYNAMIC LIVE STATUS INDICATOR */}
        <div className="hidden md:block text-right">
          <div className="flex items-center gap-2 justify-end">
             <div className="relative flex h-2 w-2">
                {isOnline && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                )}
                <span className={`relative inline-flex rounded-full h-2 w-2 ${isOnline ? 'bg-emerald-500' : 'bg-red-500'}`}></span>
              </div>
              <span className={`text-[10px] font-black uppercase tracking-widest ${isOnline ? 'text-emerald-500' : 'text-red-500'}`}>
                {isOnline ? 'Live Inventory' : 'Server Offline'}
              </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map((product) => {
          const imageUrl = product.images?.[0] ? `${BACKEND_URL}${product.images[0]}` : null;
          const isAdded = addedId === (product._id || product.id);

          return (
            <div key={product._id || product.id} className="group bg-white rounded-[2.5rem] border border-slate-100 p-6 shadow-xl hover:shadow-2xl transition-all duration-500 hover:-translate-y-2">
              <div className="aspect-square bg-slate-50 rounded-[2rem] mb-6 flex items-center justify-center overflow-hidden relative border border-slate-50">
                {imageUrl ? (
                  <img src={imageUrl} alt={product.name} className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" />
                ) : (
                  <Package size={64} className="text-slate-200" />
                )}
                <div className="absolute top-4 right-4 bg-white/90 px-4 py-2 rounded-2xl text-[10px] font-black text-indigo-600 uppercase">
                  {product.category}
                </div>
              </div>

              <div className="flex justify-between items-start mb-2">
                <h3 className="text-xl font-black text-slate-900 leading-tight">{product.name}</h3>
                {/* 🎯 FORMATTED RUPEE PRICE */}
                <span className="text-2xl font-black text-indigo-600">
                  ₹{product.price.toLocaleString('en-IN')}
                </span>
              </div>
              <p className="text-slate-500 text-sm line-clamp-2 mb-6 font-medium">
                {product.description || "Premium selection."}
              </p>

              <div className="flex items-center gap-3 mt-auto">
                {user?.role === 'manager' || user?.role === 'staff' ? (
                  <Link to="/dashboard/inventory" className="flex-1 bg-slate-900 text-white py-4 rounded-2xl font-black flex items-center justify-center gap-2 hover:bg-indigo-600 transition-all">
                    <Settings size={18} /> Manage
                  </Link>
                ) : (
                  <button 
                    onClick={() => handleAddToCart(product)} 
                    className={`flex-1 py-4 rounded-2xl font-black flex items-center justify-center gap-2 transition-all active:scale-95 ${isAdded ? 'bg-emerald-500 text-white' : 'bg-indigo-600 text-white hover:bg-indigo-700'}`}
                  >
                    {isAdded ? <CheckCircle size={18} /> : <ShoppingCart size={18} />}
                    {isAdded ? 'Added!' : 'Add to Cart'}
                  </button>
                )}
                <button className="p-4 border border-slate-100 rounded-2xl text-slate-400 hover:text-indigo-600">
                  <Info size={20} />
                </button>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default Home;