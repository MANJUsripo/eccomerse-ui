import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext'; 
import Navbar from './components/common/Navbar';
import ChatBot from './components/Chat/ChatBot'; // 🎯 New Import for AI Bot
import Login from './pages/Login';
import Register from './pages/Register';
import Home from './pages/Home';
import Inventory from './pages/dashboard/Inventory';
import Analytics from './pages/dashboard/Analytics';
import Orders from './pages/dashboard/Orders';
import Checkout from './pages/Checkout';
import MyOrders from './pages/MyOrders';

const ProtectedRoute = ({ children, allowedRoles }) => {
  const { user, loading } = useAuth();
  if (loading) return <div className="h-screen flex items-center justify-center"><div className="animate-spin rounded-full h-12 w-12 border-t-2 border-indigo-600"></div></div>;
  if (!user) return <Navigate to="/login" replace />;
  if (allowedRoles && !allowedRoles.includes(user.role)) return <Navigate to="/" replace />;
  return children;
};

function App() {
  return (
    <AuthProvider>
      <CartProvider> 
        <Router>
          <div className="min-h-screen bg-slate-50 font-sans antialiased">
            <Navbar />
            
            <Routes>
              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              <Route path="/" element={<ProtectedRoute allowedRoles={['customer', 'staff', 'manager']}><Home /></ProtectedRoute>} />
              <Route path="/checkout" element={<ProtectedRoute allowedRoles={['customer', 'staff', 'manager']}><Checkout /></ProtectedRoute>} />
              
              <Route path="/my-orders" element={<ProtectedRoute allowedRoles={['customer', 'staff', 'manager']}><MyOrders /></ProtectedRoute>} />

              <Route path="/dashboard/inventory" element={<ProtectedRoute allowedRoles={['manager', 'staff']}><Inventory /></ProtectedRoute>} />
              <Route path="/dashboard/orders" element={<ProtectedRoute allowedRoles={['manager', 'staff']}><Orders /></ProtectedRoute>} />
              <Route path="/dashboard/analytics" element={<ProtectedRoute allowedRoles={['manager']}><Analytics /></ProtectedRoute>} />

              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>

            {/* 🎯 AI Chatbot integrated globally */}
            <ChatBot /> 
          </div>
        </Router>
      </CartProvider>
    </AuthProvider>
  );
}

export default App;