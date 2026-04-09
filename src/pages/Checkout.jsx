import { useState } from 'react';
import { useCart } from '../context/CartContext';
import { Trash2, Plus, Minus, ShoppingBag, ArrowRight, Loader2, CheckCircle, AlertCircle } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../api/axios';

const Checkout = () => {
  const { cart, removeFromCart, updateQuantity, clearCart } = useCart();
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const navigate = useNavigate();

  const totalPrice = cart.reduce((acc, item) => acc + item.price * item.quantity, 0);

  const handlePayNow = async () => {
    if (cart.length === 0) return;
    
    setIsProcessing(true);
    try {
      const orderPayload = {
        items: cart.map(item => ({
          product_id: item._id || item.id,
          quantity: item.quantity,
          name: item.name,
          price: item.price
        })),
        total_amount: totalPrice
      };

      // 🚀 Using the 'api' instance that has our Interceptor
      await api.post('/orders/', orderPayload);
      
      clearCart();
      setIsSuccess(true);
    } catch (err) {
      console.error("❌ Checkout Failed:", err.response?.data);
      
      const errorMessage = err.response?.data?.detail || "Connection lost. Try again.";
      const errorCode = err.response?.status;

      if (errorCode === 401) {
        alert("🔒 Session Expired: Please log out and log back in to place an order.");
      } else {
        alert(`Payment Error (${errorCode}): ${errorMessage}`);
      }
    } finally {
      setIsProcessing(false);
    }
  };

  if (isSuccess) {
    return (
      <div className="h-[80vh] flex flex-col items-center justify-center animate-in zoom-in duration-300">
        <div className="bg-emerald-50 p-10 rounded-[4rem] mb-8">
          <CheckCircle size={100} className="text-emerald-500" />
        </div>
        <h1 className="text-4xl font-black text-slate-900">Payment Successful!</h1>
        <p className="text-slate-500 font-bold mt-2 text-center">
          Your order has been recorded. The manager will process it shortly.
        </p>
        <button 
          onClick={() => navigate('/')}
          className="mt-10 bg-slate-900 text-white px-10 py-4 rounded-2xl font-black hover:bg-indigo-600 transition-all"
        >
          Continue Shopping
        </button>
      </div>
    );
  }

  if (cart.length === 0) {
    return (
      <div className="h-[70vh] flex flex-col items-center justify-center text-center">
        <div className="bg-slate-50 p-8 rounded-[3rem] mb-6">
          <ShoppingBag size={80} className="text-slate-200" />
        </div>
        <h2 className="text-3xl font-black text-slate-900">Your cart is empty</h2>
        <Link to="/" className="mt-6 text-indigo-600 font-bold hover:underline">Back to Catalog</Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-8 grid grid-cols-1 lg:grid-cols-3 gap-12">
      <div className="lg:col-span-2 space-y-6">
        <h1 className="text-4xl font-black text-slate-900 mb-10 tracking-tight">Checkout</h1>
        {cart.map((item) => (
          <div key={item._id || item.id} className="flex items-center gap-6 bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm">
            <img src={`http://127.0.0.1:8000${item.images?.[0] || ''}`} className="w-24 h-24 rounded-2xl object-cover" alt={item.name} />
            <div className="flex-1">
              <h3 className="font-bold text-lg text-slate-900">{item.name}</h3>
              <p className="text-indigo-600 font-black">${item.price}</p>
            </div>
            <div className="flex items-center gap-3 bg-slate-50 p-2 rounded-xl">
              <button onClick={() => updateQuantity(item._id || item.id, -1)} className="p-1 hover:bg-white rounded-md transition-all"><Minus size={16} /></button>
              <span className="font-bold text-sm w-4 text-center">{item.quantity}</span>
              <button onClick={() => updateQuantity(item._id || item.id, 1)} className="p-1 hover:bg-white rounded-md transition-all"><Plus size={16} /></button>
            </div>
            <button onClick={() => removeFromCart(item._id || item.id)} className="p-3 text-slate-300 hover:text-red-500 transition-colors"><Trash2 size={20} /></button>
          </div>
        ))}
      </div>

      <div className="bg-slate-900 text-white p-10 rounded-[3rem] h-fit sticky top-24 shadow-2xl">
        <h2 className="text-2xl font-black mb-8">Summary</h2>
        <div className="space-y-4 mb-8">
          <div className="flex justify-between opacity-60 font-medium"><span>Subtotal</span><span>${totalPrice.toFixed(2)}</span></div>
          <div className="flex justify-between opacity-60 font-medium"><span>Shipping</span><span>FREE</span></div>
          <hr className="border-white/10" />
          <div className="flex justify-between text-2xl font-black"><span>Total</span><span>${totalPrice.toFixed(2)}</span></div>
        </div>
        <button 
          onClick={handlePayNow}
          disabled={isProcessing}
          className="w-full bg-indigo-600 py-5 rounded-2xl font-black flex items-center justify-center gap-3 hover:bg-indigo-500 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {isProcessing ? (
            <> <Loader2 className="animate-spin" size={20} /> Finalizing... </>
          ) : (
            <> Pay Now <ArrowRight size={20} /> </>
          )}
        </button>
        <p className="text-[10px] text-center mt-6 text-white/40 font-bold uppercase tracking-widest">Secure Encrypted Payment</p>
      </div>
    </div>
  );
};

export default Checkout;