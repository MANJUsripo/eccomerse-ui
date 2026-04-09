import { useState, useEffect } from 'react';
import api from '../../api/axios'; 
import { Plus, Trash2, Package, X, Loader2, Camera, Minus, ChevronUp, ChevronDown } from 'lucide-react';

const Inventory = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newProduct, setNewProduct] = useState({
    name: '', description: '', price: '', cost_price: '', stock: '', category: 'Electronics'
  });

  const fetchInventory = async () => {
    try {
      setLoading(true);
      const res = await api.get('/products/'); 
      setProducts(res.data);
    } catch (err) {
      console.error("❌ Sync Error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchInventory(); }, []);

  // 🎯 NEW: STOCK UPDATE LOGIC
  const handleStockUpdate = async (productId, amount) => {
    try {
      await api.patch(`/products/${productId}/stock?increment=${amount}`);
      // Optimistic Update: Update UI immediately
      setProducts(prev => prev.map(p => {
        const id = p._id || p.id;
        if (id === productId) {
          return { ...p, stock: Math.max(0, p.stock + amount) };
        }
        return p;
      }));
    } catch (err) {
      alert("Failed to update stock");
    }
  };

  const handleAddProduct = async (e) => {
    e.preventDefault();
    const formData = new FormData();
    Object.keys(newProduct).forEach(key => formData.append(key, newProduct[key]));

    const fileInput = document.getElementById('fileInput');
    if (fileInput?.files.length > 0) {
      for (let i = 0; i < fileInput.files.length; i++) {
        formData.append('files', fileInput.files[i]);
      }
    } else {
      alert("Please upload at least one image.");
      return;
    }

    try {
      await api.post('/products/', formData);
      setShowAddForm(false);
      setNewProduct({ name: '', description: '', price: '', cost_price: '', stock: '', category: 'Electronics' });
      fetchInventory();
    } catch (err) {
      alert("Add failed. Check fields.");
    }
  };

  const deleteProduct = async (id) => {
    if (window.confirm("Delete this product?")) {
      try {
        await api.delete(`/products/${id}`);
        fetchInventory();
      } catch (err) { alert("Delete failed."); }
    }
  };

  if (loading) return (
    <div className="h-screen flex items-center justify-center">
      <Loader2 className="animate-spin text-indigo-600" size={40} />
    </div>
  );

  return (
    <div className="max-w-7xl mx-auto p-6 lg:p-8">
      <div className="flex justify-between items-center mb-10">
        <div>
          <h1 className="text-4xl font-black text-slate-900 tracking-tight">Inventory Control</h1>
          <p className="text-slate-500 font-medium">Manage your products and live stock levels.</p>
        </div>
        <button onClick={() => setShowAddForm(true)} className="bg-indigo-600 text-white px-8 py-4 rounded-2xl font-black flex items-center gap-2 hover:bg-indigo-700 shadow-xl transition-all">
          <Plus size={20} /> New Item
        </button>
      </div>

      <div className="bg-white rounded-[2.5rem] shadow-xl border border-slate-100 overflow-hidden">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-50/50 border-b border-slate-100">
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Product</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest">Price</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-center">Stock Control</th>
              <th className="px-8 py-5 text-[10px] font-black text-slate-400 uppercase tracking-widest text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-50">
            {products.map((product) => {
              const displayId = product._id || product.id;
              const mainImg = product.images?.[0] ? `http://127.0.0.1:8000${product.images[0]}` : null;

              return (
                <tr key={displayId} className="hover:bg-indigo-50/30 transition-all">
                  <td className="px-8 py-6 flex items-center gap-4">
                    {mainImg ? <img src={mainImg} className="w-14 h-14 rounded-2xl object-cover" /> : <div className="p-4 bg-slate-100 rounded-2xl"><Package /></div>}
                    <div>
                      <p className="font-bold text-slate-900">{product.name}</p>
                      <p className="text-[10px] text-slate-400 font-black uppercase tracking-tighter">{product.category}</p>
                    </div>
                  </td>
                  <td className="px-8 py-6 font-black text-slate-900 text-lg">
                    ₹{product.price.toLocaleString('en-IN')}
                  </td>
                  <td className="px-8 py-6">
                    <div className="flex items-center justify-center gap-3">
                      <button 
                        onClick={() => handleStockUpdate(displayId, -1)}
                        className="p-1 rounded-lg bg-red-50 text-red-600 hover:bg-red-100 disabled:opacity-30"
                        disabled={product.stock <= 0}
                      >
                        <Minus size={16} />
                      </button>
                      
                      <div className={`min-w-[80px] text-center px-3 py-1 rounded-full text-[10px] font-black ${product.stock < 5 ? 'bg-red-100 text-red-600 animate-pulse' : 'bg-slate-100 text-slate-600'}`}>
                        {product.stock} UNITS
                      </div>

                      <button 
                        onClick={() => handleStockUpdate(displayId, 1)}
                        className="p-1 rounded-lg bg-green-50 text-green-600 hover:bg-green-100"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </td>
                  <td className="px-8 py-6 text-right">
                    <button onClick={() => deleteProduct(displayId)} className="p-3 text-slate-300 hover:text-red-500 transition-all">
                      <Trash2 size={20} />
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* MODAL remains largely same, ensure ID for fileInput is present */}
      {showAddForm && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-10 max-w-lg w-full">
             <div className="flex justify-between items-center mb-8">
              <h2 className="text-2xl font-black text-slate-900">New Product</h2>
              <button onClick={() => setShowAddForm(false)} className="text-slate-400"><X size={24} /></button>
            </div>
            <form onSubmit={handleAddProduct} className="space-y-4">
              <input type="text" placeholder="Name" required className="w-full p-4 bg-slate-50 rounded-2xl"
                value={newProduct.name} onChange={e => setNewProduct({...newProduct, name: e.target.value})} />
              
              <div className="p-4 bg-indigo-50/50 border-2 border-dashed border-indigo-100 rounded-3xl text-center">
                <label className="cursor-pointer">
                  <Camera className="mx-auto text-indigo-600 mb-2" size={32} />
                  <span className="text-[10px] font-black text-indigo-400 uppercase">Upload Images</span>
                  <input id="fileInput" type="file" multiple accept="image/*" className="hidden" />
                </label>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <input type="number" placeholder="Sell Price" required className="w-full p-4 bg-slate-50 rounded-2xl"
                  value={newProduct.price} onChange={e => setNewProduct({...newProduct, price: e.target.value})} />
                <input type="number" placeholder="Stock" required className="w-full p-4 bg-slate-50 rounded-2xl"
                  value={newProduct.stock} onChange={e => setNewProduct({...newProduct, stock: e.target.value})} />
              </div>
              
              <button type="submit" className="w-full bg-indigo-600 text-white py-5 rounded-2xl font-black text-lg hover:bg-indigo-700 transition-all">
                Confirm & Add
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default Inventory;