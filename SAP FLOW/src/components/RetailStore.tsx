import React, { useState } from 'react';
import { Store, Plus, Download, Printer, ShoppingCart, RefreshCw, Send, CheckCircle } from 'lucide-react';
import { Product, StoreReplenishment, StoreInventoryItem, PurchaseRequisition, RetailInvoice, DailySettlement, ActivityLog } from '../utils/mockData';
import { exportToCSV, printInvoice } from '../utils/exportUtils';

interface RetailStoreProps {
  products: Product[];
  storeReplenishments: StoreReplenishment[];
  setStoreReplenishments: React.Dispatch<React.SetStateAction<StoreReplenishment[]>>;
  storeInventory: StoreInventoryItem[];
  setStoreInventory: React.Dispatch<React.SetStateAction<StoreInventoryItem[]>>;
  activityLogs: ActivityLog[];
  setActivityLogs: React.Dispatch<React.SetStateAction<ActivityLog[]>>;
  userName: string;
  // S/4HANA extensions
  purchaseRequisitions: PurchaseRequisition[];
  setPurchaseRequisitions: React.Dispatch<React.SetStateAction<PurchaseRequisition[]>>;
  retailInvoices: RetailInvoice[];
  setRetailInvoices: React.Dispatch<React.SetStateAction<RetailInvoice[]>>;
  dailySettlements: DailySettlement[];
  setDailySettlements: React.Dispatch<React.SetStateAction<DailySettlement[]>>;
}

export default function RetailStore({
  products,
  storeReplenishments,
  setStoreReplenishments,
  storeInventory,
  setStoreInventory,
  activityLogs,
  setActivityLogs,
  userName,
  purchaseRequisitions,
  setPurchaseRequisitions,
  retailInvoices,
  setRetailInvoices,
  dailySettlements,
  setDailySettlements
}: RetailStoreProps) {
  const [activeSubTab, setActiveSubTab] = useState<'inventory' | 'request' | 'pos' | 'closing'>('inventory');

  // 1. Store Request (Demand) State
  const [requestProductId, setRequestProductId] = useState(products[0]?.id || '');
  const [requestQty, setRequestQty] = useState(10);

  // 2. POS Checkout State
  const [posProductId, setPosProductId] = useState(products[0]?.id || '');
  const [posQty, setPosQty] = useState(1);
  const [customerName, setCustomerName] = useState('');

  // 3. Daily Settlement State
  const [cashAmount, setCashAmount] = useState<number>(0);
  const [edcAmount, setEdcAmount] = useState<number>(0);
  const [qrisAmount, setQrisAmount] = useState<number>(0);

  const currentStoreId = 'ibox.grandindo';
  const currentStoreName = userName.includes('Store') ? userName : 'iBox Grandindo';

  // 1. Store Request Submission (Creates PR in SAP MM)
  const handleStoreRequest = (e: React.FormEvent) => {
    e.preventDefault();
    const product = products.find(p => p.id === requestProductId);
    if (!product) return;

    const prNumber = `PR-2026-00${purchaseRequisitions.length + 1}`;
    const newPR: PurchaseRequisition = {
      id: `pr-${Date.now()}`,
      prNumber: prNumber,
      storeName: currentStoreName,
      productId: product.id,
      productName: product.name,
      quantity: Number(requestQty),
      date: new Date().toISOString().split('T')[0],
      status: 'Pending PO'
    };

    setPurchaseRequisitions([newPR, ...purchaseRequisitions]);

    // Add activity log
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleString('sv-SE'),
      division: 'Store',
      user: currentStoreName,
      action: 'Create Store Request (Demand)',
      details: `Mengajukan Permintaan Stok ${prNumber} ke CDC untuk ${requestQty} unit ${product.name}.`
    };
    setActivityLogs([newLog, ...activityLogs]);

    alert(`Permintaan Stok ${prNumber} berhasil dikirim ke antrean Purchasing (SAP MM).`);
    setRequestQty(10);
  };

  // 2. POS Sales Checkout (Creates RetailInvoice - Billing AR)
  const handlePOSCheckout = (e: React.FormEvent) => {
    e.preventDefault();
    const product = products.find(p => p.id === posProductId);
    if (!product) return;

    // Check store inventory first
    const invItem = storeInventory.find(item => item.productId === posProductId && item.storeId === currentStoreId);
    if (!invItem || invItem.quantity < posQty) {
      alert(`Stok produk di toko tidak mencukupi untuk penjualan. Silakan lakukan Request Stok terlebih dahulu.`);
      return;
    }

    const totalAmount = product.price * posQty;
    const billingNumber = `BIL-AR-900${retailInvoices.length + 1}`;

    // Deduct Store Inventory
    setStoreInventory(prev => {
      return prev.map(item => 
        item.productId === posProductId && item.storeId === currentStoreId
          ? { ...item, quantity: item.quantity - posQty, serialNumbers: item.serialNumbers.slice(posQty) }
          : item
      ).filter(item => item.quantity > 0);
    });

    // Create Retail Invoice
    const newInvoice: RetailInvoice = {
      id: `ri-${Date.now()}`,
      billingNumber: billingNumber,
      storeName: currentStoreName,
      amount: totalAmount,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending Reconciliation'
    };
    setRetailInvoices([newInvoice, ...retailInvoices]);

    // Log Activity
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleString('sv-SE'),
      division: 'Store',
      user: currentStoreName,
      action: 'Retail Sales POS',
      details: `POS Kasir mencatat penjualan ${posQty} unit ${product.name} senilai Rp ${totalAmount.toLocaleString('id-ID')} (${billingNumber}).`
    };
    setActivityLogs([newLog, ...activityLogs]);

    // Print Receipt
    handlePrintPOSReceipt(billingNumber, product.name, posQty, product.price, totalAmount);

    setCustomerName('');
    setPosQty(1);
  };

  // 3. Daily Settlement Submission (Closing Shift)
  const handleDailySettlement = (e: React.FormEvent) => {
    e.preventDefault();
    const settlementId = `set-${Date.now()}`;
    
    const newSettlement: DailySettlement = {
      id: settlementId,
      storeName: currentStoreName,
      date: new Date().toISOString().split('T')[0],
      cashAmount: Number(cashAmount),
      edcAmount: Number(edcAmount),
      qrisAmount: Number(qrisAmount),
      status: 'Pending Verification'
    };

    setDailySettlements([newSettlement, ...dailySettlements]);

    // Log Activity
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleString('sv-SE'),
      division: 'Store',
      user: currentStoreName,
      action: 'Daily Settlement',
      details: `Mengirimkan Laporan Penutupan Kas Harian Toko ke Finance Pusat untuk diverifikasi.`
    };
    setActivityLogs([newLog, ...activityLogs]);

    // Print Settlement Report
    handlePrintSettlementPDF(newSettlement);

    alert(`Laporan Penutupan Kas Harian berhasil dikirim ke Divisi Finance Kantor Pusat.`);
    setCashAmount(0);
    setEdcAmount(0);
    setQrisAmount(0);
  };

  // 4. Confirm Store Goods Receipt (Receive Shipments from CDC)
  const handleReceiveShipment = (rep: StoreReplenishment) => {
    // 1. Set status to Received
    setStoreReplenishments(prev => prev.map(item => 
      item.id === rep.id ? { ...item, status: 'Received' } : item
    ));

    // 2. Add items to Store Inventory
    setStoreInventory(prev => {
      return rep.items.reduce((acc, repItem) => {
        const existingIdx = acc.findIndex(i => i.productId === repItem.productId && i.storeId === currentStoreId);
        if (existingIdx > -1) {
          acc[existingIdx].quantity += repItem.quantity;
          acc[existingIdx].serialNumbers = [
            ...acc[existingIdx].serialNumbers,
            ...Array.from({ length: repItem.quantity }, (_, idx) => `IMEI-STORE-${Date.now()}-${idx}`)
          ];
        } else {
          acc.push({
            storeId: currentStoreId,
            productId: repItem.productId,
            productName: repItem.productName,
            quantity: repItem.quantity,
            serialNumbers: Array.from({ length: repItem.quantity }, (_, idx) => `IMEI-STORE-${Date.now()}-${idx}`)
          });
        }
        return acc;
      }, [...prev]);
    });

    // Log Activity
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleString('sv-SE'),
      division: 'Store',
      user: currentStoreName,
      action: 'Store Goods Receipt',
      details: `Toko mengonfirmasi terima fisik pengiriman ${rep.deliveryOrderNumber} dari CDC.`
    };
    setActivityLogs([newLog, ...activityLogs]);
  };

  const handlePrintPOSReceipt = (bilNum: string, prodName: string, qty: number, price: number, total: number) => {
    const htmlContent = `
      <div style="font-family: 'Courier New', Courier, monospace; max-width: 300px; margin: 0 auto; font-size: 11px;">
        <div style="text-align: center; margin-bottom: 10px;">
          <h3 style="margin: 0; font-size: 13px; font-weight: bold;">iBox GRAND INDONESIA</h3>
          <p style="margin: 2px 0;">PT Erajaya Swasembada Tbk</p>
          <p style="margin: 2px 0;">Grand Indonesia West Mall, Jakarta</p>
          <p style="margin: 2px 0;">--------------------------------</p>
        </div>
        
        <p style="margin: 4px 0;">No. Billing: ${bilNum}</p>
        <p style="margin: 4px 0;">Tanggal: ${new Date().toLocaleDateString('id-ID')}</p>
        <p style="margin: 4px 0;">Kasir: POS System SD</p>
        <p style="margin: 4px 0;">Pelanggan: ${customerName || 'General Customer'}</p>
        <p style="margin: 2px 0;">--------------------------------</p>
        
        <div style="margin: 5px 0;">
          <p style="margin: 2px 0; font-weight: bold;">${prodName}</p>
          <div style="display: flex; justify-content: space-between;">
            <span>${qty} x Rp ${price.toLocaleString('id-ID')}</span>
            <span>Rp ${total.toLocaleString('id-ID')}</span>
          </div>
        </div>
        
        <p style="margin: 2px 0;">--------------------------------</p>
        <div style="display: flex; justify-content: space-between; font-weight: bold; font-size: 12px; margin-top: 5px;">
          <span>TOTAL:</span>
          <span>Rp ${total.toLocaleString('id-ID')}</span>
        </div>
        
        <div style="text-align: center; margin-top: 20px;">
          <p style="margin: 2px 0;">Terima Kasih Telah Berbelanja</p>
          <p style="margin: 2px 0;">Di Jaringan Ritel Erajaya Group</p>
          <p style="margin: 2px 0;">Garansi Resmi TAM / Erajaya</p>
        </div>
      </div>
    `;
    printInvoice(`Receipt ${bilNum}`, htmlContent);
  };

  const handlePrintSettlementPDF = (setObj: DailySettlement) => {
    const total = setObj.cashAmount + setObj.edcAmount + setObj.qrisAmount;
    const htmlContent = `
      <div class="header">
        <div class="logo-area">
          <div class="logo-title">PT ERAJAYA SWASEMBADA TBK</div>
          <div class="logo-sub">iBox Grand Indonesia - Retail Outlet</div>
        </div>
        <div>
          <div class="doc-title">DAILY CASHIER SETTLEMENT</div>
          <div class="doc-number">SET-${setObj.date}</div>
        </div>
      </div>

      <div class="details-grid">
        <div class="details-block">
          <p>Nama Outlet: ${setObj.storeName}</p>
          <p>Tanggal Penutupan: ${setObj.date}</p>
        </div>
        <div class="details-block">
          <p>Tipe Laporan: Penutupan Shift Harian</p>
          <p>Status: PENDING VERIFICATION FINANCE HO</p>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Metode Pembayaran</th>
            <th class="text-right">Nominal Disetor</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Tunai (Cash)</td>
            <td class="text-right font-mono">Rp ${setObj.cashAmount.toLocaleString('id-ID')}</td>
          </tr>
          <tr>
            <td>Mesin EDC Gesek Bank</td>
            <td class="text-right font-mono">Rp ${setObj.edcAmount.toLocaleString('id-ID')}</td>
          </tr>
          <tr>
            <td>QRIS / Digital Payment</td>
            <td class="text-right font-mono">Rp ${setObj.qrisAmount.toLocaleString('id-ID')}</td>
          </tr>
          <tr style="font-weight: bold; background-color: #f8fafc;">
            <td>TOTAL PENDAPATAN HARI INI</td>
            <td class="text-right font-mono" style="color: #013C58;">Rp ${total.toLocaleString('id-ID')}</td>
          </tr>
        </tbody>
      </table>

      <div class="stamp">DAILY CLOSING SUBMITTED - SAP SD</div>

      <div class="footer">
        Laporan penutupan kas harian ini diinput oleh kasir toko ritel dan dikirim ke SAP FI Kantor Pusat Erajaya.
      </div>
    `;
    printInvoice(`Settlement ${setObj.storeName}`, htmlContent);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-ewhite p-6 rounded-2xl border border-borderTheme shadow-soft">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-ered/10 text-ered flex items-center justify-center flex-shrink-0">
            <Store className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-text-primary">Modul Retail & Sales (SAP SD)</h2>
            <p className="text-xs text-text-secondary">Kelola pemesanan stok toko (Demand), kasir penjualan ritel (POS), dan penutupan laporan kasir harian.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setActiveSubTab('pos')}
            className="px-4 py-2 bg-ered hover:bg-ered/90 text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-md transition-all"
          >
            <ShoppingCart className="w-4 h-4" />
            <span>POS Kasir Ritel</span>
          </button>
        </div>
      </div>

      {/* Sub tabs navigation */}
      <div className="flex border-b border-borderTheme gap-1 pb-px">
        <button
          onClick={() => setActiveSubTab('inventory')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeSubTab === 'inventory' ? 'border-ered text-ered' : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          Stok Ritel Toko
        </button>
        <button
          onClick={() => setActiveSubTab('request')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeSubTab === 'request' ? 'border-ered text-ered' : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          Request Stok (Demand)
        </button>
        <button
          onClick={() => setActiveSubTab('pos')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeSubTab === 'pos' ? 'border-ered text-ered' : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          POS Kasir
        </button>
        <button
          onClick={() => setActiveSubTab('closing')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeSubTab === 'closing' ? 'border-ered text-ered' : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          Penutupan Kas Harian (Closing)
        </button>
      </div>

      {/* Subtab 1: Inventory & GR Receiving */}
      {activeSubTab === 'inventory' && (
        <div className="space-y-6">
          {/* Incoming shipments in-transit from CDC */}
          <div className="bg-ewhite rounded-2xl border border-borderTheme shadow-soft overflow-hidden">
            <div className="p-5 border-b border-borderTheme">
              <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
                Pengiriman Stok Masuk dalam Perjalanan dari CDC Gudang Pusat
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="bg-bg-primary text-text-secondary text-[10px] font-bold uppercase tracking-wider border-b border-borderTheme">
                    <th className="p-3.5">No. Surat Jalan</th>
                    <th className="p-3.5">Detail Barang</th>
                    <th className="p-3.5">Jumlah Dikirim</th>
                    <th className="p-3.5">Status Pengiriman</th>
                    <th className="p-3.5 text-right">Aksi Terima Barang</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderTheme">
                  {storeReplenishments.filter(r => r.storeId === currentStoreId && r.status === 'Shipped').map(rep => (
                    <tr key={rep.id} className="hover:bg-bg-primary/50 transition-all">
                      <td className="p-3.5 font-bold text-text-primary">{rep.deliveryOrderNumber}</td>
                      <td className="p-3.5 text-text-primary font-medium">{rep.items[0]?.productName}</td>
                      <td className="p-3.5 text-text-primary font-bold">{rep.items[0]?.quantity} Unit</td>
                      <td className="p-3.5">
                        <span className="px-2.5 py-1 bg-indigo-100 text-indigo-800 dark:bg-indigo-950/40 dark:text-indigo-400 font-bold rounded-full text-[10px]">
                          Dalam Perjalanan
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        <button
                          onClick={() => handleReceiveShipment(rep)}
                          className="px-3.5 py-1.5 bg-green-600 hover:bg-green-700 text-white font-semibold rounded-xl text-xs shadow-sm transition-all"
                        >
                          Konfirmasi Terima Barang
                        </button>
                      </td>
                    </tr>
                  ))}
                  {storeReplenishments.filter(r => r.storeId === currentStoreId && r.status === 'Shipped').length === 0 && (
                    <tr>
                      <td colSpan={5} className="p-6 text-center text-text-secondary">
                        Tidak ada pengiriman logistik aktif dari CDC saat ini.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Active Store Stock Inventory */}
          <div className="bg-ewhite rounded-2xl border border-borderTheme shadow-soft overflow-hidden">
            <div className="p-5 border-b border-borderTheme">
              <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
                Persediaan Stok Fisik Etalase iBox Grand Indonesia
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="bg-bg-primary text-text-secondary text-[10px] font-bold uppercase tracking-wider border-b border-borderTheme">
                    <th className="p-3.5">Nama Gadget / Produk</th>
                    <th className="p-3.5">Jumlah Stok Tersedia</th>
                    <th className="p-3.5">Status Persediaan</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderTheme">
                  {storeInventory.map((item, idx) => (
                    <tr key={idx} className="hover:bg-bg-primary/50 transition-all">
                      <td className="p-3.5 text-text-primary font-bold">{item.productName}</td>
                      <td className="p-3.5 text-text-primary font-extrabold">{item.quantity} Unit</td>
                      <td className="p-3.5">
                        <span className={`px-2.5 py-1 font-bold rounded-full text-[10px] ${
                          item.quantity > 2 ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'
                        }`}>
                          {item.quantity > 2 ? 'Stok Aman' : 'Stok Menipis (Butuh Request)'}
                        </span>
                      </td>
                    </tr>
                  ))}
                  {storeInventory.length === 0 && (
                    <tr>
                      <td colSpan={3} className="p-6 text-center text-text-secondary">
                        Semua stok toko kosong. Silakan lakukan pengisian barang via Request Stok.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 2: Request Stok (Demand -> PR) */}
      {activeSubTab === 'request' && (
        <div className="bg-ewhite p-6 rounded-2xl border border-borderTheme shadow-soft space-y-6">
          <div className="pb-3 border-b border-borderTheme flex justify-between items-center">
            <h3 className="text-sm font-bold text-text-primary">Buat Request Pengisian Stok Baru (Demand - SAP MM PR)</h3>
            <span className="text-[10px] bg-ered/10 text-ered font-bold px-2 py-0.5 rounded-md">SAP SD Store Demand</span>
          </div>

          <form onSubmit={handleStoreRequest} className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Pilih Handphone / Gadget
              </label>
              <select
                value={requestProductId}
                onChange={(e) => setRequestProductId(e.target.value)}
                className="w-full p-2.5 bg-bg-primary border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-ered"
              >
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Jumlah Pengisian (Unit)
              </label>
              <input
                type="number"
                min="1"
                value={requestQty}
                onChange={(e) => setRequestQty(Number(e.target.value))}
                className="w-full p-2.5 bg-bg-primary border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-ered"
              />
            </div>

            <div className="md:col-span-2 flex justify-end pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 bg-ered hover:bg-ered/90 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md transition-all"
              >
                <Send className="w-4 h-4" />
                <span>Kirim Store Request (PR)</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Subtab 3: POS Kasir */}
      {activeSubTab === 'pos' && (
        <div className="bg-ewhite p-6 rounded-2xl border border-borderTheme shadow-soft space-y-6">
          <div className="pb-3 border-b border-borderTheme flex justify-between items-center">
            <h3 className="text-sm font-bold text-text-primary">POS Kasir Penjualan HP Erajaya</h3>
            <span className="text-[10px] bg-green-100 text-green-700 font-bold px-2 py-0.5 rounded-md">SAP SD Cashier</span>
          </div>

          <form onSubmit={handlePOSCheckout} className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Nama Customer / Pembeli
              </label>
              <input
                type="text"
                placeholder="Masukkan nama pelanggan..."
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                required
                className="w-full p-2.5 bg-bg-primary border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-ered"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Pilih HP dari Stok Toko
              </label>
              <select
                value={posProductId}
                onChange={(e) => setPosProductId(e.target.value)}
                className="w-full p-2.5 bg-bg-primary border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-ered"
              >
                {storeInventory.map(item => (
                  <option key={item.productId} value={item.productId}>
                    {item.productName} (Sisa: {item.quantity})
                  </option>
                ))}
                {storeInventory.length === 0 && (
                  <option value="">Stok Toko Kosong!</option>
                )}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Jumlah Penjualan
              </label>
              <input
                type="number"
                min="1"
                value={posQty}
                onChange={(e) => setPosQty(Number(e.target.value))}
                className="w-full p-2.5 bg-bg-primary border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-ered"
              />
            </div>

            <div className="sm:col-span-2 md:col-span-4 flex justify-end pt-2">
              <button
                type="submit"
                disabled={storeInventory.length === 0}
                className="px-5 py-2.5 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md transition-all"
              >
                <ShoppingCart className="w-4 h-4" />
                <span>Simpan Penjualan & Cetak Struk (PDF)</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Subtab 4: Daily Cashier Settlement (Penutupan Shift) */}
      {activeSubTab === 'closing' && (
        <div className="bg-ewhite p-6 rounded-2xl border border-borderTheme shadow-soft space-y-6">
          <div className="pb-3 border-b border-borderTheme flex justify-between items-center">
            <h3 className="text-sm font-bold text-text-primary">Daily Cashier Settlement (Laporan Kasir Harian)</h3>
            <span className="text-[10px] bg-amber-500/10 text-amber-600 font-bold px-2 py-0.5 rounded-md">SAP FI Closing</span>
          </div>

          <form onSubmit={handleDailySettlement} className="grid grid-cols-1 md:grid-cols-3 gap-5">
            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Total Uang Tunai (Cash)
              </label>
              <input
                type="number"
                min="0"
                placeholder="Rp 0"
                value={cashAmount || ''}
                onChange={(e) => setCashAmount(Number(e.target.value))}
                className="w-full p-2.5 bg-bg-primary border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-ered font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Total Pembayaran EDC Gesek Bank
              </label>
              <input
                type="number"
                min="0"
                placeholder="Rp 0"
                value={edcAmount || ''}
                onChange={(e) => setEdcAmount(Number(e.target.value))}
                className="w-full p-2.5 bg-bg-primary border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-ered font-mono"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Total Pembayaran QRIS / E-Wallet
              </label>
              <input
                type="number"
                min="0"
                placeholder="Rp 0"
                value={qrisAmount || ''}
                onChange={(e) => setQrisAmount(Number(e.target.value))}
                className="w-full p-2.5 bg-bg-primary border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-ered font-mono"
              />
            </div>

            <div className="md:col-span-3 flex justify-end pt-2">
              <button
                type="submit"
                className="px-5 py-2.5 bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 shadow-md transition-all"
              >
                <Printer className="w-4 h-4" />
                <span>Kirim Setoran & Cetak Slip Laporan (PDF)</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
