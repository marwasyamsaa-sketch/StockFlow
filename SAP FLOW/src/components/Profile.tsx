import React, { useState } from 'react';
import { User, Shield, Key, Plus, Trash2, Tag, Smartphone } from 'lucide-react';
import { Product, ActivityLog } from '../utils/mockData';

interface ProfileProps {
  user: {
    email: string;
    name: string;
    role: 'Admin' | 'Division' | 'Store';
    division: 'Admin' | 'Warehouse' | 'QC' | 'Purchasing' | 'Store' | 'Finance';
  };
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  activityLogs: ActivityLog[];
  setActivityLogs: React.Dispatch<React.SetStateAction<ActivityLog[]>>;
}

export default function Profile({
  user,
  products,
  setProducts,
  activityLogs,
  setActivityLogs
}: ProfileProps) {
  const [showAddForm, setShowAddForm] = useState(false);
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('Apple');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState<'Smartphone' | 'Accessories' | 'IoT'>('Smartphone');
  const [price, setPrice] = useState(15000000);

  const handleAddProduct = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name || !sku) return;

    const newProd: Product = {
      id: `prod-${Date.now()}`,
      name: name,
      brand: brand,
      sku: sku.toUpperCase(),
      category: category,
      price: Number(price),
      iconName: category === 'Smartphone' ? 'Smartphone' : category === 'IoT' ? 'Watch' : 'Headphones'
    };

    setProducts([...products, newProd]);

    // Log activity
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleString('sv-SE'),
      division: 'Admin',
      user: user.name,
      action: 'Create Master Product',
      details: `Menambahkan produk master baru: ${name} (${sku}).`
    };
    setActivityLogs([newLog, ...activityLogs]);

    setName('');
    setSku('');
    setShowAddForm(false);
  };

  const handleDeleteProduct = (productId: string, productName: string) => {
    if (confirm(`Apakah Anda yakin ingin menghapus ${productName} dari katalog master?`)) {
      setProducts(prev => prev.filter(p => p.id !== productId));

      // Log activity
      const newLog: ActivityLog = {
        id: `log-${Date.now()}`,
        timestamp: new Date().toLocaleString('sv-SE'),
        division: 'Admin',
        user: user.name,
        action: 'Delete Master Product',
        details: `Menghapus produk master: ${productName}.`
      };
      setActivityLogs([newLog, ...activityLogs]);
    }
  };

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* Profile Card */}
      <div className="bg-ewhite p-6 rounded-2xl border border-borderTheme shadow-soft flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-2xl bg-epurple text-white font-bold flex items-center justify-center text-2xl shadow-md uppercase">
            {user.name.charAt(0)}
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-text-primary">{user.name}</h2>
            <p className="text-xs text-text-secondary font-mono">{user.email}</p>
            <div className="flex items-center gap-2 mt-2">
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-ered/10 text-ered border border-ered/20">
                PT Erajaya Swasembada Tbk
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-epurple/10 text-epurple border border-epurple/20">
                {user.division === 'Admin' ? 'Super Admin' : `Divisi ${user.division}`}
              </span>
            </div>
          </div>
        </div>

        <div className="p-4 bg-bg-primary rounded-xl border border-borderTheme text-xs space-y-1 self-start md:self-center">
          <div className="flex items-center gap-1.5 font-bold text-text-primary">
            <Shield className="w-4 h-4 text-green-500" />
            <span>Sesi Autentikasi Aktif</span>
          </div>
          <p className="text-text-secondary text-[11px]">Terhubung via Enterprise SSO Erajaya Group.</p>
        </div>
      </div>

      {/* Master Catalog Management Section */}
      <div className="bg-ewhite p-6 rounded-2xl border border-borderTheme shadow-soft space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-borderTheme">
          <div>
            <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider flex items-center gap-2">
              <Tag className="w-4 h-4 text-epurple" />
              <span>Manajemen Katalog Master Produk (SAP MM)</span>
            </h3>
            <p className="text-[10px] text-text-secondary mt-0.5">
              {user.role === 'Admin' 
                ? 'Sebagai Admin, Anda memiliki otorisasi penuh untuk menambah, mengedit, dan menghapus master produk.' 
                : 'Otorisasi terbatas: Hanya Admin yang dapat menambah atau menghapus produk master.'}
            </p>
          </div>

          {user.role === 'Admin' && (
            <button
              onClick={() => setShowAddForm(!showAddForm)}
              className="px-4 py-2 bg-epurple hover:bg-epurple-hover text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-md transition-all self-start sm:self-center"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Produk Master</span>
            </button>
          )}
        </div>

        {/* Add Product Form (Admin Only) */}
        {showAddForm && user.role === 'Admin' && (
          <form onSubmit={handleAddProduct} className="bg-bg-primary p-5 rounded-2xl border border-epurple space-y-4 animate-in fade-in duration-200">
            <h4 className="text-xs font-bold text-text-primary uppercase">Form Tambah Gadget / Produk Baru</h4>
            
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block text-[11px] font-semibold text-text-secondary uppercase mb-1">
                  Nama Lengkap Gadget
                </label>
                <input
                  type="text"
                  placeholder="Contoh: iPhone 16 Pro Max 512GB"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-2 bg-ewhite border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-epurple"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-text-secondary uppercase mb-1">
                  Brand / Brand Principal
                </label>
                <select
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  className="w-full p-2 bg-ewhite border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-epurple"
                >
                  <option value="Apple">Apple</option>
                  <option value="Samsung">Samsung</option>
                  <option value="Xiaomi">Xiaomi</option>
                  <option value="Anker">Anker</option>
                  <option value="DJI">DJI</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-text-secondary uppercase mb-1">
                  Kode SKU Produksi
                </label>
                <input
                  type="text"
                  placeholder="Contoh: AAPL-IP16PM-512"
                  value={sku}
                  onChange={(e) => setSku(e.target.value)}
                  className="w-full p-2 bg-ewhite border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-epurple font-mono"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-text-secondary uppercase mb-1">
                  Kategori
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value as any)}
                  className="w-full p-2 bg-ewhite border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-epurple"
                >
                  <option value="Smartphone">Smartphone</option>
                  <option value="Accessories">Accessories</option>
                  <option value="IoT">IoT</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-text-secondary uppercase mb-1">
                  Harga Patokan Jual (IDR)
                </label>
                <input
                  type="number"
                  step="100000"
                  value={price}
                  onChange={(e) => setPrice(Number(e.target.value))}
                  className="w-full p-2 bg-ewhite border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-epurple"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowAddForm(false)}
                className="px-4 py-1.5 border border-borderTheme text-text-secondary text-xs rounded-xl font-semibold hover:bg-ewhite"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-1.5 bg-epurple hover:bg-epurple-hover text-white text-xs rounded-xl font-semibold shadow-md"
              >
                Simpan Ke Master Data
              </button>
            </div>
          </form>
        )}

        {/* Master Products Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-bg-primary text-text-secondary text-[10px] font-bold uppercase tracking-wider border-b border-borderTheme">
                <th className="p-3.5">SKU Produksi</th>
                <th className="p-3.5">Nama Produk</th>
                <th className="p-3.5">Brand</th>
                <th className="p-3.5">Kategori</th>
                <th className="p-3.5 text-right">Harga Patokan Ritel</th>
                {user.role === 'Admin' && <th className="p-3.5 text-right">Aksi Admin</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-borderTheme">
              {products.map(prod => (
                <tr key={prod.id} className="hover:bg-bg-primary/50 transition-all">
                  <td className="p-3.5 font-mono text-[11px] text-text-secondary">{prod.sku}</td>
                  <td className="p-3.5 font-bold text-text-primary">
                    <span className="mr-2">
                      {prod.category === 'Smartphone' ? (
                        <Smartphone className="inline-block w-4 h-4 text-text-secondary" />
                      ) : (
                        <Tag className="inline-block w-4 h-4 text-text-secondary" />
                      )}
                    </span>
                    <span>{prod.name}</span>
                  </td>
                  <td className="p-3.5 text-text-primary font-medium">{prod.brand}</td>
                  <td className="p-3.5 text-text-secondary">{prod.category}</td>
                  <td className="p-3.5 text-right font-semibold text-text-primary">
                    {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(prod.price)}
                  </td>
                  {user.role === 'Admin' && (
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => handleDeleteProduct(prod.id, prod.name)}
                        className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition-all"
                        title="Hapus Produk Master"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
