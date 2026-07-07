import React, { useState } from 'react';
import { ShoppingCart, Plus, Download, Printer, CheckCircle, Clock, FileText, ArrowRight } from 'lucide-react';
import { Product, PurchaseRequisition, PurchaseOrder, ActivityLog } from '../utils/mockData';
import { exportToCSV, printInvoice } from '../utils/exportUtils';

interface PurchasingProps {
  products: Product[];
  purchaseRequisitions: PurchaseRequisition[];
  setPurchaseRequisitions: React.Dispatch<React.SetStateAction<PurchaseRequisition[]>>;
  purchaseOrders: PurchaseOrder[];
  setPurchaseOrders: React.Dispatch<React.SetStateAction<PurchaseOrder[]>>;
  activityLogs: ActivityLog[];
  setActivityLogs: React.Dispatch<React.SetStateAction<ActivityLog[]>>;
  userName: string;
}

export default function Purchasing({
  products,
  purchaseRequisitions,
  setPurchaseRequisitions,
  purchaseOrders,
  setPurchaseOrders,
  activityLogs,
  setActivityLogs,
  userName
}: PurchasingProps) {
  const [showForm, setShowForm] = useState(false);
  const [vendor, setVendor] = useState('Apple Inc. Cupertino');
  const [selectedProductId, setSelectedProductId] = useState(products[0]?.id || '');
  const [quantity, setQuantity] = useState(20);

  // Filter pending PRs (Purchase Requisitions waiting to be converted to PO)
  const pendingPRs = purchaseRequisitions.filter(pr => pr.status === 'Pending PO');

  const handleConvertPRtoPO = (pr: PurchaseRequisition) => {
    // 1. Mark PR as Converted
    setPurchaseRequisitions(prev => prev.map(item => 
      item.id === pr.id ? { ...item, status: 'Converted to PO' } : item
    ));

    // 2. Determine Vendor
    let targetVendor = 'Apple Inc. Cupertino';
    const targetProduct = products.find(p => p.id === pr.productId);
    if (targetProduct) {
      if (targetProduct.brand === 'Samsung') targetVendor = 'Samsung Electronics Indonesia';
      if (targetProduct.brand === 'Xiaomi') targetVendor = 'Xiaomi Technology Ltd';
    }

    // 3. Create PO
    const newPoNumber = `PO-2026-00${purchaseOrders.length + 1}`;
    const newPO: PurchaseOrder = {
      id: `po-${Date.now()}`,
      poNumber: newPoNumber,
      prNumber: pr.prNumber,
      vendor: targetVendor,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending GR', // S/4HANA: starts with pending GR
      items: [
        {
          productId: pr.productId,
          productName: pr.productName,
          quantity: pr.quantity
        }
      ]
    };

    setPurchaseOrders([newPO, ...purchaseOrders]);

    // Add log
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleString('sv-SE'),
      division: 'Purchasing',
      user: userName,
      action: 'Convert PR to PO',
      details: `Mengubah ${pr.prNumber} menjadi ${newPoNumber} untuk ${targetVendor} (${pr.quantity} unit ${pr.productName}).`
    };
    setActivityLogs([newLog, ...activityLogs]);
  };

  const handleCreateDirectPO = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedProductId || quantity <= 0) return;

    const targetProduct = products.find(p => p.id === selectedProductId);
    if (!targetProduct) return;

    const newPoNumber = `PO-2026-00${purchaseOrders.length + 1}`;
    const newPO: PurchaseOrder = {
      id: `po-${Date.now()}`,
      poNumber: newPoNumber,
      vendor: vendor,
      date: new Date().toISOString().split('T')[0],
      status: 'Pending GR',
      items: [
        {
          productId: targetProduct.id,
          productName: targetProduct.name,
          quantity: Number(quantity)
        }
      ]
    };

    setPurchaseOrders([newPO, ...purchaseOrders]);

    // Add log
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleString('sv-SE'),
      division: 'Purchasing',
      user: userName,
      action: 'Create Direct PO',
      details: `Menerbitkan langsung PO ${newPoNumber} ke ${vendor} (${quantity} unit ${targetProduct.name}).`
    };
    setActivityLogs([newLog, ...activityLogs]);

    setShowForm(false);
    setQuantity(20);
  };

  const handleExportCSV = () => {
    const dataToExport = purchaseOrders.map(po => ({
      'PO Number': po.poNumber,
      'Linked PR': po.prNumber || 'Direct PO',
      'Vendor': po.vendor,
      'Tanggal': po.date,
      'Status': po.status,
      'Jumlah Item': po.items.reduce((acc, i) => acc + i.quantity, 0)
    }));
    exportToCSV(dataToExport, `Laporan_Purchase_Order_Erajaya_${new Date().toISOString().split('T')[0]}`);
  };

  const handlePrintPDF = (po: PurchaseOrder) => {
    const itemsRows = po.items.map(item => `
      <tr>
        <td>${item.productName}</td>
        <td class="text-right">${item.quantity} Unit</td>
      </tr>
    `).join('');

    const htmlContent = `
      <div class="header">
        <div class="logo-area">
          <div class="logo-title">PT ERAJAYA SWASEMBADA TBK</div>
          <div class="logo-sub">Central Distribution Center - Erajaya Plaza, Jakarta</div>
        </div>
        <div>
          <div class="doc-title">PURCHASE ORDER</div>
          <div class="doc-number">${po.poNumber}</div>
        </div>
      </div>

      <div class="details-grid">
        <div class="details-block">
          <h4>Vendor Principal:</h4>
          <p><strong>${po.vendor}</strong></p>
          <p>Global Supply Chain Division</p>
        </div>
        <div class="details-block">
          <h4>Detail Transaksi SAP:</h4>
          <p>Tanggal PO: ${po.date}</p>
          <p>Status: ${po.status}</p>
          <p>Referensi PR: ${po.prNumber || 'Direct Purchase'}</p>
          <p>Diterbitkan Oleh: ${userName} (Purchasing MM)</p>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Deskripsi Barang / Gadget</th>
            <th class="text-right">Kuantitas Impor</th>
          </tr>
        </thead>
        <tbody>
          ${itemsRows}
        </tbody>
      </table>

      <div class="stamp">VERIFIKASI SAP MM - PROCURE TO PAY</div>

      <div class="footer">
        Dokumen Purchase Order ini diterbitkan oleh Modul SAP S/4HANA Materials Management Erajaya Swasembada Tbk.
      </div>
    `;
    printInvoice(`Purchase Order ${po.poNumber}`, htmlContent);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-ewhite p-6 rounded-2xl border border-borderTheme shadow-soft">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-epurple/10 text-epurple flex items-center justify-center flex-shrink-0">
            <ShoppingCart className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-text-primary">Modul Purchasing & Procurement (SAP MM)</h2>
            <p className="text-xs text-text-secondary">Kelola demand pengisian stok dari gerai ritel (PR) dan konversikan menjadi PO resmi ke Principal.</p>
          </div>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 border border-borderTheme hover:bg-bg-primary text-text-primary text-xs font-semibold rounded-xl flex items-center gap-2 transition-all"
          >
            <Download className="w-4 h-4 text-text-secondary" />
            <span>Ekspor Excel (.csv)</span>
          </button>
          <button
            onClick={() => setShowForm(!showForm)}
            className="px-4 py-2 bg-epurple hover:bg-epurple-hover text-white text-xs font-semibold rounded-xl flex items-center gap-2 shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Buat Direct PO</span>
          </button>
        </div>
      </div>

      {/* Direct PO Form */}
      {showForm && (
        <div className="bg-ewhite p-6 rounded-2xl border border-epurple shadow-card space-y-4 animate-in fade-in duration-200">
          <div className="pb-3 border-b border-borderTheme flex justify-between items-center">
            <h3 className="text-sm font-bold text-text-primary">Form Penerbitan Purchase Order Langsung (Direct PO)</h3>
            <span className="text-[10px] bg-epurple/10 text-epurple font-bold px-2 py-0.5 rounded-md">SAP MM Module</span>
          </div>

          <form onSubmit={handleCreateDirectPO} className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Vendor Principal
              </label>
              <select
                value={vendor}
                onChange={(e) => setVendor(e.target.value)}
                className="w-full p-2.5 bg-bg-primary border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-epurple"
              >
                <option value="Apple Inc. Cupertino">Apple Inc. Cupertino</option>
                <option value="Samsung Electronics Indonesia">Samsung Electronics Indonesia</option>
                <option value="Xiaomi Technology Ltd">Xiaomi Technology Ltd</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Pilih Gadget / Produk
              </label>
              <select
                value={selectedProductId}
                onChange={(e) => setSelectedProductId(e.target.value)}
                className="w-full p-2.5 bg-bg-primary border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-epurple"
              >
                {products.map(p => (
                  <option key={p.id} value={p.id}>{p.name} ({p.sku})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Kuantitas Impor (Unit)
              </label>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(Number(e.target.value))}
                className="w-full p-2.5 bg-bg-primary border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-epurple"
              />
            </div>

            <div className="md:col-span-3 flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="px-4 py-2 border border-borderTheme text-text-secondary text-xs rounded-xl font-semibold hover:bg-bg-primary"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-epurple hover:bg-epurple-hover text-white text-xs rounded-xl font-semibold shadow-md"
              >
                Terbitkan Direct PO
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Purchase Requisitions Queue (PR - Demand) */}
        <div className="lg:col-span-1 bg-ewhite p-5 rounded-2xl border border-borderTheme shadow-soft space-y-4">
          <div className="pb-3 border-b border-borderTheme flex justify-between items-center">
            <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider flex items-center gap-1.5">
              <FileText className="w-4 h-4 text-epurple" />
              <span>Purchase Requisitions (PR)</span>
            </h3>
            <span className="text-[10px] bg-amber-500/10 text-amber-600 font-bold px-2 py-0.5 rounded-md">
              {pendingPRs.length} Demand
            </span>
          </div>

          <div className="space-y-3 max-h-[400px] overflow-y-auto">
            {pendingPRs.map(pr => (
              <div key={pr.id} className="p-3 bg-bg-primary rounded-xl border border-borderTheme text-xs space-y-2.5">
                <div className="flex justify-between items-start">
                  <span className="font-bold text-text-primary">{pr.prNumber}</span>
                  <span className="text-[9px] text-text-secondary font-mono">{pr.date}</span>
                </div>
                <div>
                  <p className="font-semibold text-text-primary">{pr.productName}</p>
                  <span className="text-[10px] text-text-secondary block mt-0.5">Permintaan: {pr.storeName}</span>
                </div>
                <div className="flex justify-between items-center pt-2 border-t border-borderTheme/50">
                  <span className="font-bold text-epurple">{pr.quantity} Unit</span>
                  <button
                    onClick={() => handleConvertPRtoPO(pr)}
                    className="px-3 py-1 bg-epurple hover:bg-epurple-hover text-white text-[10px] font-bold rounded-lg flex items-center gap-1 transition-all"
                  >
                    <span>Ubah ke PO</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
            {pendingPRs.length === 0 && (
              <p className="text-xs text-text-secondary text-center py-6">
                Tidak ada permintaan stok (PR) dari toko ritel saat ini.
              </p>
            )}
          </div>
        </div>

        {/* PO History List (Right Columns) */}
        <div className="lg:col-span-2 bg-ewhite rounded-2xl border border-borderTheme shadow-soft overflow-hidden">
          <div className="p-5 border-b border-borderTheme flex justify-between items-center">
            <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
              Daftar Riwayat Purchase Order (PO)
            </h3>
            <span className="text-xs text-text-secondary font-medium">{purchaseOrders.length} Dokumen Aktif</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-bg-primary text-text-secondary text-[10px] font-bold uppercase tracking-wider border-b border-borderTheme">
                  <th className="p-3.5">No. PO</th>
                  <th className="p-3.5">Referensi PR</th>
                  <th className="p-3.5">Vendor</th>
                  <th className="p-3.5">Kuantitas</th>
                  <th className="p-3.5">Status Alur SAP</th>
                  <th className="p-3.5 text-right">Aksi Dokumen</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderTheme">
                {purchaseOrders.map(po => {
                  let statusBadge = 'bg-yellow-100 text-yellow-800 dark:bg-yellow-950/40 dark:text-yellow-400';
                  if (po.status === 'Pending QC') statusBadge = 'bg-amber-100 text-amber-800 dark:bg-amber-950/40 dark:text-amber-400';
                  if (po.status === 'QC Inspected') statusBadge = 'bg-blue-100 text-blue-800 dark:bg-blue-950/40 dark:text-blue-400';
                  if (po.status === 'Completed') statusBadge = 'bg-green-100 text-green-800 dark:bg-green-950/40 dark:text-green-400';

                  return (
                    <tr key={po.id} className="hover:bg-bg-primary/50 transition-all">
                      <td className="p-3.5 font-bold text-text-primary whitespace-nowrap">{po.poNumber}</td>
                      <td className="p-3.5 text-text-secondary font-mono">{po.prNumber || 'Direct PO'}</td>
                      <td className="p-3.5 text-text-primary font-medium">{po.vendor}</td>
                      <td className="p-3.5 text-text-primary font-extrabold">
                        {po.items[0]?.quantity} Unit
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold inline-flex items-center gap-1 ${statusBadge}`}>
                          {po.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right whitespace-nowrap">
                        <button
                          onClick={() => handlePrintPDF(po)}
                          className="px-3 py-1.5 border border-borderTheme hover:border-epurple hover:text-epurple rounded-xl text-[11px] font-semibold text-text-secondary inline-flex items-center gap-1.5 transition-all"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Cetak PO (PDF)</span>
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
