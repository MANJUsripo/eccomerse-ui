import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../api/axios';
import { User, Mail, Lock, UserCheck, Loader2, Sparkles, AlertCircle } from 'lucide-react';

const Register = () => {
  const [formData, setFormData] = useState({ username: '', email: '', password: '', role: 'customer' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(''); // 🎯 Clear error immediately at start

    try {
      const res = await api.post('/auth/register', formData);
      console.log("Registration Success:", res.data);
      navigate('/login');
    } catch (err) {
      // 🎯 IMPROVED ERROR PARSING: 
      // Handles FastAPI's default {detail: "message"} or array-based validation errors
      const backendError = err.response?.data?.detail;
      
      if (Array.isArray(backendError)) {
        // If it's a validation error (like password too short)
        setError(backendError[0].msg);
      } else if (typeof backendError === 'string') {
        setError(backendError);
      } else {
        setError('Registration failed. Please check your connection.');
      }
      
      console.error("Registration Error Object:", err.response);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
      <div className="flex w-full max-w-4xl bg-white rounded-3xl shadow-2xl overflow-hidden border border-gray-100 min-h-[600px]">
        
        {/* Left Side: Visual/Marketing */}
        <div className="hidden md:flex md:w-1/2 bg-indigo-600 p-12 text-white flex-col justify-center relative overflow-hidden">
            <div className="relative z-10">
                <Sparkles size={48} className="mb-6 text-indigo-300" />
                <h2 className="text-4xl font-bold mb-4 tracking-tight">Start your journey with us.</h2>
                <p className="text-indigo-100 text-lg">Join thousands of high-performers today. Experience the best e-commerce platform.</p>
            </div>
            <div className="absolute -bottom-20 -left-20 w-64 h-64 bg-indigo-500 rounded-full blur-3xl opacity-50"></div>
        </div>

        {/* Right Side: Form */}
        <div className="w-full md:w-1/2 p-8 lg:p-12 flex flex-col justify-center">
          <h2 className="text-3xl font-black text-gray-900 mb-2">Create Account</h2>
          <p className="text-gray-500 mb-8 text-sm">Fill in your details to get started.</p>

          {/* 🎯 UPDATED ERROR DISPLAY: Using a dedicated alert box */}
          {error && (
            <div className="mb-6 flex items-center gap-3 p-4 bg-red-50 border border-red-100 text-red-600 rounded-2xl animate-in fade-in slide-in-from-top-2">
              <AlertCircle size={20} />
              <p className="text-sm font-bold">{error}</p>
            </div>
          )}
          
          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="group border-b border-gray-200 focus-within:border-indigo-600 transition-all py-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Username</label>
              <div className="flex items-center mt-1">
                <User size={18} className="text-gray-400 mr-3 group-focus-within:text-indigo-600" />
                <input 
                  type="text" required placeholder="JohnDoe"
                  className="w-full outline-none text-gray-800 bg-transparent font-medium placeholder:text-gray-300"
                  onChange={(e) => setFormData({...formData, username: e.target.value})}
                  value={formData.username}
                />
              </div>
            </div>

            <div className="group border-b border-gray-200 focus-within:border-indigo-600 transition-all py-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Email Address</label>
              <div className="flex items-center mt-1">
                <Mail size={18} className="text-gray-400 mr-3 group-focus-within:text-indigo-600" />
                <input 
                  type="email" required placeholder="john@example.com"
                  className="w-full outline-none text-gray-800 bg-transparent font-medium placeholder:text-gray-300"
                  onChange={(e) => setFormData({...formData, email: e.target.value})}
                  value={formData.email}
                />
              </div>
            </div>

            <div className="group border-b border-gray-200 focus-within:border-indigo-600 transition-all py-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Secure Password</label>
              <div className="flex items-center mt-1">
                <Lock size={18} className="text-gray-400 mr-3 group-focus-within:text-indigo-600" />
                <input 
                  type="password" required placeholder="••••••••"
                  className="w-full outline-none text-gray-800 bg-transparent font-medium placeholder:text-gray-300"
                  onChange={(e) => setFormData({...formData, password: e.target.value})}
                  value={formData.password}
                />
              </div>
            </div>

            <div className="group border-b border-gray-200 focus-within:border-indigo-600 transition-all py-2">
              <label className="text-[10px] font-black text-gray-400 uppercase tracking-[0.2em]">Account Type</label>
              <div className="flex items-center mt-1">
                <UserCheck size={18} className="text-gray-400 mr-3 group-focus-within:text-indigo-600" />
                <select 
                  className="w-full outline-none text-gray-800 bg-transparent appearance-none cursor-pointer font-medium"
                  value={formData.role}
                  onChange={(e) => setFormData({...formData, role: e.target.value})}
                >
                  <option value="customer">Customer</option>
                  <option value="staff">Staff</option>
                  <option value="manager">Manager</option>
                </select>
              </div>
            </div>

            <button
              type="submit" disabled={loading}
              className="w-full mt-4 bg-indigo-600 text-white font-black py-4 rounded-2xl shadow-xl shadow-indigo-100 hover:bg-indigo-700 hover:shadow-indigo-200 active:scale-[0.98] transition-all flex justify-center items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
            >
              {loading ? <Loader2 className="animate-spin" /> : 'Create Account'}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-500 font-medium">
            Already have an account? <Link to="/login" className="text-indigo-600 font-bold hover:underline underline-offset-4">Login</Link>
          </p>
        </div>
      </div>
    </div>
  );
};

export default Register;