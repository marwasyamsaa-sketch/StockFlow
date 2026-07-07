import React, { useState } from 'react';
import { Boxes, Package, Download, Printer, ArrowRight, CheckCircle, Navigation, Archive } from 'lucide-react';
import { Product, PurchaseOrder, QCLog, WarehouseItem, StoreReplenishment, ActivityLog } from '../utils/mockData';
import { exportToCSV, printInvoice } from '../utils/exportUtils';

interface WarehouseCDCProps {
  products: Product[];
  purchaseOrders: PurchaseOrder[];
  setPurchaseOrders: React.Dispatch<React.SetStateAction<PurchaseOrder[]>>;
  qcLogs: QCLog[];
  setQcLogs: React.Dispatch<React.SetStateAction<QCLog[]>>;
  warehouseItems: WarehouseItem[];
  setWarehouseItems: React.Dispatch<React.SetStateAction<WarehouseItem[]>>;
  storeReplenishments: StoreReplenishment[];
  setStoreReplenishments: React.Dispatch<React.SetStateAction<StoreReplenishment[]>>;
  activityLogs: ActivityLog[];
  setActivityLogs: React.Dispatch<React.SetStateAction<ActivityLog[]>>;
  userName: string;
}

export default function WarehouseCDC({
  products,
  purchaseOrders,
  setPurchaseOrders,
  qcLogs,
  setQcLogs,
  warehouseItems,
  setWarehouseItems,
  storeReplenishments,
  setStoreReplenishments,
  activityLogs,
  setActivityLogs,
  userName
}: WarehouseCDCProps) {
  const [activeSubTab, setActiveSubTab] = useState<'inventory' | 'gr' | 'putaway' | 'shipping'>('inventory');
  
  // Storage locations
  const storageBins = ['Cage A-01', 'Cage A-02', 'Rack B-01', 'Rack B-02', 'Rack B-03', 'Zone C-01'];

  // Putaway Form State
  const [selectedPutawayPOId, setSelectedPutawayPOId] = useState<string | null>(null);
  const [selectedBin, setSelectedBin] = useState(storageBins[0]);

  // Goods Issue (Shipping) State
  const [selectedRepId, setSelectedRepId] = useState<string | null>(null);

  // 1. Goods Receipt (GR) - Process POs that are 'Pending GR'
  const pendingGRPOs = purchaseOrders.filter(po => po.status === 'Pending GR');

  const handleGoodsReceipt = (po: PurchaseOrder) => {
    const grDoc = '5000000' + (Math.floor(Math.random() * 9000) + 1000);
    // S/4HANA: Goods Receipt transitions status to 'Pending QC' for Quality Inspection
    setPurchaseOrders(prev => prev.map(item => 
      item.id === po.id ? { ...item, status: 'Pending QC', sapMatDocGR: grDoc } : item
    ));

    // Log activity
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleString('sv-SE'),
      division: 'Warehouse',
      user: userName,
      action: 'Goods Receipt',
      details: `Melakukan Goods Receipt (GR) untuk PO ${po.poNumber} [SAP Material Document: ${grDoc}]. Mengirim ${po.items[0]?.quantity} unit ${po.items[0]?.productName} ke Karantina Inspeksi QM.`
    };
    setActivityLogs([newLog, ...activityLogs]);
  };

  // 2. Putaway - Process POs that are 'QC Inspected' (having QC log)
  const pendingPutawayPOs = purchaseOrders.filter(po => po.status === 'QC Inspected');
  const selectedPutawayPO = purchaseOrders.find(po => po.id === selectedPutawayPOId);

  const handlePutawaySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPutawayPO) return;

    const poItem = selectedPutawayPO.items[0];
    const qcLog = qcLogs.find(log => log.poNumber === selectedPutawayPO.poNumber);
    if (!poItem) return;

    // Use passed quantity from QC logs, or default to PO quantity if QC log not found
    const passedQty = qcLog ? qcLog.items[0]?.quantityPassed : poItem.quantity;
    
    if (passedQty > 0) {
      // Add or update items in CDC Inventory
      setWarehouseItems(prev => {
        const existingItemIdx = prev.findIndex(item => item.productId === poItem.productId && item.rackLocation === selectedBin);
        if (existingItemIdx > -1) {
          return prev.map((item, idx) => 
            idx === existingItemIdx 
              ? { 
                  ...item, 
                  quantity: item.quantity + passedQty,
                  serialNumbers: [...item.serialNumbers, ...Array.from({ length: passedQty }, (_, i) => `IMEI-NEW-${Date.now()}-${i}`)]
                } 
              : item
          );
        } else {
          const product = products.find(p => p.id === poItem.productId);
          return [
            ...prev,
            {
              productId: poItem.productId,
              sku: product ? product.sku : 'SKU-NEW',
              name: poItem.productName,
              category: product ? product.category : 'Smartphone',
              quantity: passedQty,
              rackLocation: selectedBin,
              serialNumbers: Array.from({ length: passedQty }, (_, i) => `IMEI-NEW-${Date.now()}-${i}`)
            }
          ];
        }
      });
    }

    // Set PO to Completed
    setPurchaseOrders(prev => prev.map(po => 
      po.id === selectedPutawayPO.id ? { ...po, status: 'Completed' } : po
    ));

    // Log Activity
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleString('sv-SE'),
      division: 'Warehouse',
      user: userName,
      action: 'Putaway',
      details: `Menyelesaikan Putaway untuk PO ${selectedPutawayPO.poNumber}: Menyusun ${passedQty} unit ${poItem.productName} di rak ${selectedBin}.`
    };
    setActivityLogs([newLog, ...activityLogs]);

    setSelectedPutawayPOId(null);
  };

  // 3. Goods Issue (GI) / Shipping - Process Store Requests
  const pendingReplenishments = storeReplenishments.filter(r => r.status === 'Pending');

  const handleGoodsIssue = (rep: StoreReplenishment) => {
    const doNumber = `DO-2026-00${storeReplenishments.length + 1}`;
    const giDoc = '4900000' + (Math.floor(Math.random() * 9000) + 1000);
    
    // Decrease CDC Inventory
    setWarehouseItems(prev => {
      return prev.map(invItem => {
        const repItem = rep.items.find(ri => ri.productId === invItem.productId);
        if (repItem && invItem.quantity >= repItem.quantity) {
          return {
            ...invItem,
            quantity: invItem.quantity - repItem.quantity,
            serialNumbers: invItem.serialNumbers.slice(repItem.quantity)
          };
        }
        return invItem;
      }).filter(item => item.quantity > 0);
    });

    // Update replenishment status
    setStoreReplenishments(prev => prev.map(item => 
      item.id === rep.id ? { ...item, status: 'Shipped', deliveryOrderNumber: doNumber } : item
    ));

    // Log Activity
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleString('sv-SE'),
      division: 'Warehouse',
      user: userName,
      action: 'Goods Issue',
      details: `Menerbitkan Goods Issue (GI) ${doNumber} [SAP Material Document: ${giDoc}] untuk ${rep.storeName} (${rep.items[0]?.quantity} unit ${rep.items[0]?.productName}).`
    };
    setActivityLogs([newLog, ...activityLogs]);
  };

  const handleExportCSV = () => {
    exportToCSV(warehouseItems, `Laporan_Stok_Warehouse_CDC_${new Date().toISOString().split('T')[0]}`);
  };

  const handlePrintDO = (rep: StoreReplenishment) => {
    const itemsRows = rep.items.map(item => `
      <tr>
        <td>${item.productName}</td>
        <td class="text-right">${item.quantity} Unit</td>
      </tr>
    `).join('');

    const htmlContent = `
      <div class="header">
        <div class="logo-area">
          <div class="logo-title">PT ERAJAYA SWASEMBADA TBK</div>
          <div class="logo-sub">Central Distribution Center (CDC) Hub - Jakarta</div>
        </div>
        <div>
          <div class="doc-title">DELIVERY ORDER (SURAT JALAN)</div>
          <div class="doc-number">${rep.deliveryOrderNumber || 'DO-TEMP'}</div>
        </div>
      </div>

      <div class="details-grid">
        <div class="details-block">
          <h4>Pengirim (Gudang CDC):</h4>
          <p><strong>Erajaya Central Distribution Center</strong></p>
          <p>Kawasan Industri Cengkareng, Jakarta</p>
        </div>
        <div class="details-block">
          <h4>Tujuan Pengiriman (Store):</h4>
          <p><strong>${rep.storeName}</strong></p>
          <p>Erajaya Retail Store Outlet</p>
        </div>
      </div>

      <div class="details-grid" style="margin-top: 10px;">
        <div class="details-block">
          <p>Tanggal Pengiriman: ${rep.date}</p>
          <p>Kurir Logistik: Erajaya Express Cargo</p>
        </div>
        <div class="details-block">
          <p>Status: SHIPPED / IN TRANSIT</p>
          <p>Penanggung Jawab: ${userName} (Warehouse WM)</p>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Deskripsi Handphone / Gadget</th>
            <th class="text-right">Kuantitas Dikirim</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRows}
        </tbody>
      </table>

      <div class="stamp">VERIFIKASI SAP WM - GOODS ISSUE</div>

      <div class="footer">
        Surat Jalan (Delivery Order) ini diterbitkan secara otomatis oleh Modul SAP S/4HANA Warehouse Management Erajaya.
      </div>
    `;
    printInvoice(`Surat Jalan ${rep.deliveryOrderNumber}`, htmlContent);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-ewhite p-6 rounded-2xl border border-borderTheme shadow-soft">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center flex-shrink-0">
            <Boxes className="w-6 h-6 animate-pulse" />
          </div>
          <div>
            <h2 className="text-base font-bold text-text-primary">Modul Warehouse Management (SAP WM)</h2>
            <p className="text-xs text-text-secondary">Kelola Goods Receipt (GR), penempatan rak bin gudang CDC (Putaway), dan penerbitan Surat Jalan (GI).</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 border border-borderTheme hover:bg-bg-primary text-text-primary text-xs font-semibold rounded-xl flex items-center gap-2 transition-all"
          >
            <Download className="w-4 h-4 text-text-secondary" />
            <span>Ekspor Stok Excel</span>
          </button>
        </div>
      </div>

      {/* Sub tabs navigation */}
      <div className="flex border-b border-borderTheme gap-1 pb-px">
        <button
          onClick={() => { setActiveSubTab('inventory'); setSelectedPutawayPOId(null); }}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeSubTab === 'inventory' ? 'border-amber-500 text-amber-600' : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          CDC Inventory Stock
        </button>
        <button
          onClick={() => { setActiveSubTab('gr'); setSelectedPutawayPOId(null); }}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeSubTab === 'gr' ? 'border-amber-500 text-amber-600' : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          <span>Goods Receipt (GR)</span>
          {pendingGRPOs.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[9px] font-bold">
              {pendingGRPOs.length}
            </span>
          )}
        </button>
        <button
          onClick={() => { setActiveSubTab('putaway'); setSelectedPutawayPOId(null); }}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeSubTab === 'putaway' ? 'border-amber-500 text-amber-600' : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          <span>Putaway Rak Bin</span>
          {pendingPutawayPOs.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-blue-600 text-white text-[9px] font-bold">
              {pendingPutawayPOs.length}
            </span>
          )}
        </button>
        <button
          onClick={() => { setActiveSubTab('shipping'); setSelectedPutawayPOId(null); }}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeSubTab === 'shipping' ? 'border-amber-500 text-amber-600' : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          <span>Goods Issue (DO)</span>
          {pendingReplenishments.length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-purple-600 text-white text-[9px] font-bold">
              {pendingReplenishments.length}
            </span>
          )}
        </button>
      </div>

      {/* Subtab 1: Inventory List */}
      {activeSubTab === 'inventory' && (
        <div className="bg-ewhite rounded-2xl border border-borderTheme shadow-soft overflow-hidden">
          <div className="p-5 border-b border-borderTheme flex justify-between items-center">
            <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
              Daftar Persediaan Gudang Pusat CDC Erajaya
            </h3>
            <span className="text-xs text-text-secondary">{warehouseItems.length} SKU Aktif</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-bg-primary text-text-secondary text-[10px] font-bold uppercase tracking-wider border-b border-borderTheme">
                  <th className="p-3.5">SKU / Kode Material</th>
                  <th className="p-3.5">Nama Produk</th>
                  <th className="p-3.5">Kategori</th>
                  <th className="p-3.5">Rak Bin Gudang</th>
                  <th className="p-3.5">Kuantitas Stok</th>
                  <th className="p-3.5">Detail IMEI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderTheme">
                {warehouseItems.map((item, idx) => (
                  <tr key={idx} className="hover:bg-bg-primary/50 transition-all">
                    <td className="p-3.5 font-bold text-text-primary">{item.sku}</td>
                    <td className="p-3.5 text-text-primary font-medium">{item.name}</td>
                    <td className="p-3.5 text-text-secondary">{item.category}</td>
                    <td className="p-3.5">
                      <span className="px-2.5 py-1 bg-amber-500/10 text-amber-600 dark:text-amber-400 font-bold rounded-lg text-[10px]">
                        {item.rackLocation}
                      </span>
                    </td>
                    <td className="p-3.5 text-text-primary font-extrabold">{item.quantity} Unit</td>
                    <td className="p-3.5 text-text-secondary max-w-xs truncate font-mono text-[10px]">
                      {item.serialNumbers.slice(0, 3).join(', ')} {item.serialNumbers.length > 3 ? '...' : ''}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subtab 2: Goods Receipt (GR) */}
      {activeSubTab === 'gr' && (
        <div className="bg-ewhite rounded-2xl border border-borderTheme shadow-soft overflow-hidden">
          <div className="p-5 border-b border-borderTheme">
            <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
              Antrean Goods Receipt (Konfirmasi Fisik Barang Masuk)
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-bg-primary text-text-secondary text-[10px] font-bold uppercase tracking-wider border-b border-borderTheme">
                  <th className="p-3.5">No. PO</th>
                  <th className="p-3.5">Supplier Vendor</th>
                  <th className="p-3.5">Detail Barang</th>
                  <th className="p-3.5">Total Unit</th>
                  <th className="p-3.5 text-right">Aksi SAP WM</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderTheme">
                {pendingGRPOs.map(po => (
                  <tr key={po.id} className="hover:bg-bg-primary/50 transition-all">
                    <td className="p-3.5 font-bold text-text-primary">{po.poNumber}</td>
                    <td className="p-3.5 text-text-primary font-medium">{po.vendor}</td>
                    <td className="p-3.5 text-text-primary">{po.items[0]?.productName}</td>
                    <td className="p-3.5 text-text-primary font-bold">{po.items[0]?.quantity} Unit</td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => handleGoodsReceipt(po)}
                        className="px-4 py-1.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
                      >
                        Konfirmasi Goods Receipt (GR)
                      </button>
                    </td>
                  </tr>
                ))}
                {pendingGRPOs.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-text-secondary">
                      Tidak ada antrean PO baru yang membutuhkan konfirmasi Goods Receipt (GR).
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subtab 3: Putaway Rak Bin */}
      {activeSubTab === 'putaway' && (
        <div className="space-y-6">
          {/* Putaway Form */}
          {selectedPutawayPO && (
            <div className="bg-ewhite p-6 rounded-2xl border border-blue-500 shadow-card space-y-4 animate-in fade-in duration-200">
              <div className="pb-3 border-b border-borderTheme flex justify-between items-center">
                <h3 className="text-sm font-bold text-text-primary">Putaway Penempatan Rak: {selectedPutawayPO.poNumber}</h3>
                <span className="text-[10px] bg-blue-100 text-blue-700 font-bold px-2 py-0.5 rounded-md">SAP WM Putaway</span>
              </div>

              <form onSubmit={handlePutawaySubmit} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                    Produk & Unit Lolos QC
                  </label>
                  <div className="p-2.5 bg-bg-primary rounded-xl text-xs text-text-primary font-bold">
                    {selectedPutawayPO.items[0]?.productName}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                    Pilih Koordinat Rak Bin Gudang CDC
                  </label>
                  <select
                    value={selectedBin}
                    onChange={(e) => setSelectedBin(e.target.value)}
                    className="w-full p-2.5 bg-bg-primary border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-blue-500"
                  >
                    {storageBins.map(bin => (
                      <option key={bin} value={bin}>{bin}</option>
                    ))}
                  </select>
                </div>

                <div className="sm:col-span-2 flex justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedPutawayPOId(null)}
                    className="px-4 py-2 border border-borderTheme text-text-secondary text-xs rounded-xl font-semibold hover:bg-bg-primary"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs rounded-xl font-semibold shadow-md"
                  >
                    Konfirmasi Putaway Rak Bin
                  </button>
                </div>
              </form>
            </div>
          )}

          {/* Pending Putaway Table */}
          <div className="bg-ewhite rounded-2xl border border-borderTheme shadow-soft overflow-hidden">
            <div className="p-5 border-b border-borderTheme">
              <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
                Antrean Putaway (Penyusunan di Rak Gudang CDC)
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="bg-bg-primary text-text-secondary text-[10px] font-bold uppercase tracking-wider border-b border-borderTheme">
                    <th className="p-3.5">No. PO</th>
                    <th className="p-3.5">Detail Barang</th>
                    <th className="p-3.5">Total Impor</th>
                    <th className="p-3.5">Unit Lolos QC</th>
                    <th className="p-3.5 text-right">Aksi Putaway</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderTheme">
                  {pendingPutawayPOs.map(po => {
                    const qmlog = qcLogs.find(log => log.poNumber === po.poNumber);
                    const passedQty = qmlog ? qmlog.items[0]?.quantityPassed : po.items[0]?.quantity;
                    return (
                      <tr key={po.id} className="hover:bg-bg-primary/50 transition-all">
                        <td className="p-3.5 font-bold text-text-primary">{po.poNumber}</td>
                        <td className="p-3.5 text-text-primary font-medium">{po.items[0]?.productName}</td>
                        <td className="p-3.5 text-text-secondary">{po.items[0]?.quantity} Unit</td>
                        <td className="p-3.5 font-bold text-green-600">{passedQty} Unit Lolos</td>
                        <td className="p-3.5 text-right">
                          <button
                            onClick={() => setSelectedPutawayPOId(po.id)}
                            className="px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
                          >
                            Pilih Lokasi Rak Bin
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                  {pendingPutawayPOs.length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-8 text-center text-text-secondary">
                        Tidak ada antrean putaway baru yang menunggu rak bin.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 4: Goods Issue / DO */}
      {activeSubTab === 'shipping' && (
        <div className="bg-ewhite rounded-2xl border border-borderTheme shadow-soft overflow-hidden">
          <div className="p-5 border-b border-borderTheme flex justify-between items-center">
            <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
              Antrean Permintaan Kirim Toko Ritel (Goods Issue - Delivery Order)
            </h3>
            <span className="text-xs text-text-secondary font-medium">{pendingReplenishments.length} Toko Antre</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-bg-primary text-text-secondary text-[10px] font-bold uppercase tracking-wider border-b border-borderTheme">
                  <th className="p-3.5">Tanggal Request</th>
                  <th className="p-3.5">Nama Toko</th>
                  <th className="p-3.5">Detail Gadget</th>
                  <th className="p-3.5">Jumlah Dikirim</th>
                  <th className="p-3.5 text-right">Proses Kirim (Surat Jalan)</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderTheme">
                {pendingReplenishments.map(rep => (
                  <tr key={rep.id} className="hover:bg-bg-primary/50 transition-all">
                    <td className="p-3.5 text-text-secondary font-mono text-[11px]">{rep.date}</td>
                    <td className="p-3.5 text-text-primary font-bold">{rep.storeName}</td>
                    <td className="p-3.5 text-text-primary font-medium">{rep.items[0]?.productName}</td>
                    <td className="p-3.5 text-text-primary font-extrabold">{rep.items[0]?.quantity} Unit</td>
                    <td className="p-3.5 text-right">
                      <button
                        onClick={() => handleGoodsIssue(rep)}
                        className="px-4 py-1.5 bg-purple-600 hover:bg-purple-700 text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
                      >
                        Terbitkan Goods Issue & DO
                      </button>
                    </td>
                  </tr>
                ))}
                {pendingReplenishments.length === 0 && (
                  <tr>
                    <td colSpan={5} className="p-8 text-center text-text-secondary">
                      Tidak ada permintaan kirim stok toko ritel aktif yang menunggu Goods Issue.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Shipping / Sent DO History */}
      {activeSubTab === 'shipping' && (
        <div className="bg-ewhite rounded-2xl border border-borderTheme shadow-soft overflow-hidden">
          <div className="p-5 border-b border-borderTheme flex justify-between items-center">
            <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
              Riwayat Surat Jalan / Delivery Order (DO) yang Dikirim
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-bg-primary text-text-secondary text-[10px] font-bold uppercase tracking-wider border-b border-borderTheme">
                  <th className="p-3.5">No. Surat Jalan</th>
                  <th className="p-3.5">Tanggal Kirim</th>
                  <th className="p-3.5">Toko Tujuan</th>
                  <th className="p-3.5">Jumlah Barang</th>
                  <th className="p-3.5">Status Logistik</th>
                  <th className="p-3.5 text-right">Aksi Dokumen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderTheme">
                {storeReplenishments.filter(r => r.status !== 'Pending').map(rep => (
                  <tr key={rep.id} className="hover:bg-bg-primary/50 transition-all">
                    <td className="p-3.5 font-bold text-text-primary">{rep.deliveryOrderNumber}</td>
                    <td className="p-3.5 text-text-secondary font-mono text-[11px]">{rep.date}</td>
                    <td className="p-3.5 text-text-primary font-medium">{rep.storeName}</td>
                    <td className="p-3.5 text-text-primary">{rep.items[0]?.quantity} Unit</td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                        rep.status === 'Received' 
                          ? 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-400' 
                          : 'bg-indigo-100 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-400'
                      }`}>
                        {rep.status === 'Received' ? 'Received (Diterima)' : 'In Transit (Dikirim)'}
                      </span>
                    </td>
                    <td className="p-3.5 text-right whitespace-nowrap">
                      <button
                        onClick={() => handlePrintDO(rep)}
                        className="px-3 py-1.5 border border-borderTheme hover:border-purple-600 hover:text-purple-600 rounded-xl text-[11px] font-semibold text-text-secondary inline-flex items-center gap-1.5 transition-all"
                      >
                        <Printer className="w-3.5 h-3.5" />
                        <span>Cetak DO (PDF)</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
