import React, { useState } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Legend
} from 'recharts';
import { 
  ShoppingBag, ShieldAlert, Boxes, TrendingUp, Search, RefreshCw, FileText
} from 'lucide-react';
import { Product, PurchaseOrder, QCLog, WarehouseItem, StoreReplenishment, ActivityLog } from '../utils/mockData';

interface AdminDashboardProps {
  products: Product[];
  purchaseOrders: PurchaseOrder[];
  qcLogs: QCLog[];
  warehouseItems: WarehouseItem[];
  storeReplenishments: StoreReplenishment[];
  activityLogs: ActivityLog[];
}

export default function AdminDashboard({
  products,
  purchaseOrders,
  qcLogs,
  warehouseItems,
  storeReplenishments,
  activityLogs
}: AdminDashboardProps) {
  const [logSearch, setLogSearch] = useState('');

  // 1. Calculate KPIs
  const totalPOs = purchaseOrders.length;
  
  // QC pass rate
  let totalQCPassed = 0;
  let totalQCItems = 0;
  qcLogs.forEach(log => {
    log.items.forEach(item => {
      totalQCPassed += item.quantityPassed;
      totalQCItems += (item.quantityPassed + item.quantityFailed);
    });
  });
  const qcPassRate = totalQCItems > 0 ? ((totalQCPassed / totalQCItems) * 100).toFixed(1) : '100';

  // CDC Capacity
  const totalStockInCDC = warehouseItems.reduce((acc, curr) => acc + curr.quantity, 0);
  const maxCDCCapacity = 1000;
  const cdcUtilization = ((totalStockInCDC / maxCDCCapacity) * 100).toFixed(1);

  // Total Sales count (Completed replenishments/sales)
  const totalDeliveries = storeReplenishments.filter(r => r.status === 'Received').length;

  // 2. Format Charts Data
  // Weekly Sales Area Chart (Mock data)
  const salesHistory = [
    { name: 'Senin', sales: 12 },
    { name: 'Selasa', sales: 18 },
    { name: 'Rabu', sales: 15 },
    { name: 'Kamis', sales: 22 },
    { name: 'Jumat', sales: 30 },
    { name: 'Sabtu', sales: 25 },
    { name: 'Minggu', sales: 19 },
  ];

  // Stock by Category Bar Chart
  const brandStock = products.map(p => {
    const cdcItem = warehouseItems.find(wi => wi.productId === p.id);
    return {
      name: p.name.length > 20 ? p.name.substring(0, 17) + '...' : p.name,
      stok: cdcItem ? cdcItem.quantity : 0
    };
  }).filter(item => item.stok > 0);

  // Filter logs
  const filteredLogs = activityLogs.filter(log => 
    log.user.toLowerCase().includes(logSearch.toLowerCase()) ||
    log.action.toLowerCase().includes(logSearch.toLowerCase()) ||
    log.division.toLowerCase().includes(logSearch.toLowerCase()) ||
    log.details.toLowerCase().includes(logSearch.toLowerCase())
  );

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-8">
      {/* KPI Section */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* KPI 1 */}
        <div className="bg-ewhite p-5 rounded-2xl border border-borderTheme shadow-soft flex items-center justify-between transition-all">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
              Total Purchase Orders (MM)
            </span>
            <h3 className="text-2xl font-extrabold text-text-primary">{totalPOs}</h3>
            <span className="text-[10px] text-epurple font-semibold">100% Terintegrasi SAP</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-epurple/10 text-epurple flex items-center justify-center shadow-inner">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 2 */}
        <div className="bg-ewhite p-5 rounded-2xl border border-borderTheme shadow-soft flex items-center justify-between transition-all">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
              Tingkat Kelulusan QC (QA)
            </span>
            <h3 className="text-2xl font-extrabold text-text-primary">{qcPassRate}%</h3>
            <span className="text-[10px] text-eblue font-semibold">Dari {totalQCItems} unit diinspeksi</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-eblue/10 text-eblue flex items-center justify-center shadow-inner">
            <ShieldAlert className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 3 */}
        <div className="bg-ewhite p-5 rounded-2xl border border-borderTheme shadow-soft flex items-center justify-between transition-all">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
              Utilisasi Gudang CDC (WM)
            </span>
            <h3 className="text-2xl font-extrabold text-text-primary">{cdcUtilization}%</h3>
            <span className="text-[10px] text-eyellow font-semibold">{totalStockInCDC} / {maxCDCCapacity} Unit Gadget</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-eyellow/10 text-eyellow flex items-center justify-center shadow-inner">
            <Boxes className="w-6 h-6" />
          </div>
        </div>

        {/* KPI 4 */}
        <div className="bg-ewhite p-5 rounded-2xl border border-borderTheme shadow-soft flex items-center justify-between transition-all">
          <div className="space-y-1">
            <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">
              Pengiriman Ritel Selesai (SD)
            </span>
            <h3 className="text-2xl font-extrabold text-text-primary">{totalDeliveries} Toko</h3>
            <span className="text-[10px] text-ered font-semibold">Status Goods Receipt Toko</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-ered/10 text-ered flex items-center justify-center shadow-inner">
            <ShoppingBag className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Weekly Sales Chart */}
        <div className="bg-ewhite p-6 rounded-2xl border border-borderTheme shadow-soft space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-borderTheme">
            <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider">
              Grafik Penjualan Ritel Rata-Rata Mingguan (Unit)
            </h4>
            <span className="flex items-center gap-1 text-[10px] font-semibold text-ered">
              <TrendingUp className="w-3 h-3" />
              <span>+15% Pekan Ini</span>
            </span>
          </div>
          <div className="h-72 w-full text-xs">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={salesHistory} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--red)" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="var(--red)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-secondary)" />
                <YAxis stroke="var(--text-secondary)" />
                <Tooltip />
                <Area type="monotone" dataKey="sales" name="Unit Terjual" stroke="var(--red)" fillOpacity={1} fill="url(#colorSales)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Stock Breakdown Bar Chart */}
        <div className="bg-ewhite p-6 rounded-2xl border border-borderTheme shadow-soft space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-borderTheme">
            <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider">
              Stok Aktif Gadget di Rak Gudang CDC Erajaya (Unit)
            </h4>
            <span className="text-[10px] text-text-secondary">Pembaruan Real-Time</span>
          </div>
          <div className="h-72 w-full text-[10px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={brandStock} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-color)" />
                <XAxis dataKey="name" stroke="var(--text-secondary)" tick={{ fontSize: 9 }} />
                <YAxis stroke="var(--text-secondary)" />
                <Tooltip />
                <Bar dataKey="stok" name="Stok CDC" fill="var(--blue)" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Audit Logs Table */}
      <div className="bg-ewhite p-6 rounded-2xl border border-borderTheme shadow-soft space-y-4">
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4 pb-4 border-b border-borderTheme">
          <div>
            <h4 className="text-xs font-bold text-text-primary uppercase tracking-wider">
              Log Audit Transaksi SAP (Cross-Divisional)
            </h4>
            <p className="text-[10px] text-text-secondary mt-0.5">
              Melacak alur mutasi barang dari Siti (Purchasing) hingga Toko Ritel.
            </p>
          </div>
          <div className="relative w-full sm:w-72">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-secondary">
              <Search className="w-3.5 h-3.5" />
            </span>
            <input
              type="text"
              placeholder="Cari log berdasarkan divisi, aksi, user..."
              value={logSearch}
              onChange={(e) => setLogSearch(e.target.value)}
              className="w-full pl-9 pr-4 py-1.5 bg-bg-primary border border-borderTheme text-[11px] rounded-xl outline-none text-text-primary focus:border-epurple transition-all"
            />
          </div>
        </div>

        {/* Logs Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-bg-primary text-text-secondary text-[10px] font-bold uppercase tracking-wider border-b border-borderTheme">
                <th className="p-3">Waktu</th>
                <th className="p-3">Divisi</th>
                <th className="p-3">Karyawan</th>
                <th className="p-3">Aksi Transaksi</th>
                <th className="p-3">Detail Perubahan</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderTheme">
              {filteredLogs.map(log => {
                let badgeStyle = 'bg-gray-100 text-gray-800';
                if (log.division === 'Purchasing') badgeStyle = 'bg-purple-100 text-purple-800 dark:bg-purple-950/30 dark:text-purple-400';
                if (log.division === 'QC') badgeStyle = 'bg-blue-100 text-blue-800 dark:bg-blue-950/30 dark:text-blue-400';
                if (log.division === 'Warehouse') badgeStyle = 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/30 dark:text-yellow-400';
                if (log.division === 'Store') badgeStyle = 'bg-red-100 text-red-800 dark:bg-red-950/30 dark:text-red-400';

                return (
                  <tr key={log.id} className="hover:bg-bg-primary/50 transition-all">
                    <td className="p-3 text-text-secondary font-mono text-[10px] whitespace-nowrap">{log.timestamp}</td>
                    <td className="p-3">
                      <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold ${badgeStyle}`}>
                        {log.division}
                      </span>
                    </td>
                    <td className="p-3 font-semibold text-text-primary whitespace-nowrap">{log.user}</td>
                    <td className="p-3 font-semibold text-text-primary whitespace-nowrap">{log.action}</td>
                    <td className="p-3 text-text-secondary leading-relaxed max-w-xs sm:max-w-md truncate md:whitespace-normal">
                      {log.details}
                    </td>
                  </tr>
                );
              })}
              {filteredLogs.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-text-secondary">
                    Tidak ada catatan log transaksi yang cocok dengan pencarian Anda.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
