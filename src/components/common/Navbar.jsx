import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { LogOut, ShoppingBag, BarChart3, Menu, X, Settings, ShoppingCart, Package, ListChecks } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const { cart } = useCart();
  const navigate = useNavigate();
  const location = useLocation();
  const [menuOpen, setMenuOpen] = useState(false);

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  const hideNavItems = location.pathname === '/login' || location.pathname === '/register';

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    navigate('/login');
  };

  const isManager = user?.role === 'manager';
  const isStaff = user?.role === 'staff';

  return (
    <nav className="sticky top-0 z-50 bg-white/80 backdrop-blur-md border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-20 items-center">
          
          <Link to="/" className="flex items-center group">
            <div className="bg-indigo-600 p-2.5 rounded-xl group-hover:rotate-12 transition-all duration-300 shadow-lg shadow-indigo-200">
              <ShoppingBag className="h-5 w-5 text-white" />
            </div>
            <span className="ml-3 text-2xl font-black tracking-tighter text-gray-900">E-STORE<span className="text-indigo-600">.</span></span>
          </Link>

          {!hideNavItems && (
            <div className="hidden md:flex items-center space-x-8">
              <Link to="/" className="text-sm font-bold text-gray-500 hover:text-indigo-600">Catalog</Link>
              
              {/* My Orders: Hidden for Managers */}
              {!isManager && (
                <Link to="/my-orders" className="text-sm font-bold text-gray-500 hover:text-indigo-600 flex items-center gap-2">
                  <ListChecks size={16} /> My Orders
                </Link>
              )}
              
              {(isManager || isStaff) && (
                <>
                  <Link to="/dashboard/inventory" className="text-sm font-bold text-gray-500 hover:text-indigo-600 flex items-center gap-2">
                    <Settings size={16} /> Inventory
                  </Link>
                  <Link to="/dashboard/orders" className="text-sm font-bold text-gray-500 hover:text-indigo-600 flex items-center gap-2">
                    <Package size={16} /> Orders Feed
                  </Link>
                </>
              )}

              {isManager && (
                <Link to="/dashboard/analytics" className="text-sm font-bold text-gray-500 hover:text-indigo-600 flex items-center gap-2">
                  <BarChart3 size={16} /> Analytics
                </Link>
              )}
            </div>
          )}

          <div className="hidden md:flex items-center space-x-6">
            {/* 🎯 Cart Symbol: Hidden on Login/Register AND Hidden for Managers */}
            {!hideNavItems && !isManager && (
              <Link to="/checkout" className="relative p-2.5 text-gray-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-xl transition-all">
                <ShoppingCart size={22} />
                {cartCount > 0 && (
                  <span className="absolute top-1 right-1 bg-red-500 text-white text-[10px] font-black w-5 h-5 flex items-center justify-center rounded-full border-2 border-white">
                    {cartCount}
                  </span>
                )}
              </Link>
            )}

            {user ? (
              <div className="flex items-center gap-4 pl-6 border-l border-gray-100">
                <div className="flex flex-col items-end text-right">
                  <span className="text-sm font-black text-gray-900 leading-none">{user.email.split('@')[0]}</span>
                  <span className="text-[10px] font-bold text-indigo-500 uppercase tracking-widest mt-1">{user.role}</span>
                </div>
                <button onClick={handleLogout} className="p-2.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-xl">
                  <LogOut size={20} />
                </button>
              </div>
            ) : (
              location.pathname !== '/login' && (
                <Link to="/login" className="px-6 py-2.5 bg-indigo-600 text-white text-sm font-black rounded-xl hover:bg-indigo-700">
                  Login
                </Link>
              )
            )}
          </div>

          {/* Mobile menu button logic remains same */}
          <div className="md:hidden flex items-center gap-4">
            <button onClick={() => setMenuOpen(!menuOpen)} className="text-gray-600 p-2 rounded-lg">
              {menuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;