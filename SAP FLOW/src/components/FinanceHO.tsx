import React, { useState, useEffect } from 'react';
import { Activity, Download, Printer, DollarSign, ArrowRight, ShieldCheck, CheckCircle2, AlertCircle, Archive } from 'lucide-react';
import { 
  Product, 
  VendorInvoice, 
  RetailInvoice, 
  DailySettlement, 
  ActivityLog, 
  WarehouseItem,
  PurchaseOrder,
  QCLog
} from '../utils/mockData';
import { exportToCSV, printInvoice } from '../utils/exportUtils';

interface FinanceHOProps {
  products: Product[];
  warehouseItems: WarehouseItem[];
  vendorInvoices: VendorInvoice[];
  setVendorInvoices: React.Dispatch<React.SetStateAction<VendorInvoice[]>>;
  retailInvoices: RetailInvoice[];
  setRetailInvoices: React.Dispatch<React.SetStateAction<RetailInvoice[]>>;
  dailySettlements: DailySettlement[];
  setDailySettlements: React.Dispatch<React.SetStateAction<DailySettlement[]>>;
  activityLogs: ActivityLog[];
  setActivityLogs: React.Dispatch<React.SetStateAction<ActivityLog[]>>;
  userName: string;
  purchaseOrders: PurchaseOrder[];
  qcLogs: QCLog[];
}

export default function FinanceHO({
  products,
  warehouseItems,
  vendorInvoices,
  setVendorInvoices,
  retailInvoices,
  setRetailInvoices,
  dailySettlements,
  setDailySettlements,
  activityLogs,
  setActivityLogs,
  userName,
  purchaseOrders,
  qcLogs
}: FinanceHOProps) {
  const [activeSubTab, setActiveSubTab] = useState<'dashboard' | 'ap' | 'ar' | 'gl'>('dashboard');

  // Central Cash Position State (managed in component session)
  const [cashPosition, setCashPosition] = useState<number>(1542890000);

  useEffect(() => {
    fetch('http://localhost:3000/api/cash-position')
      .then(res => res.json())
      .then(data => {
        if (data.cashPosition !== undefined) {
          setCashPosition(data.cashPosition);
        }
      })
      .catch(err => console.warn('Gagal memuat kas dari server.'));
  }, [vendorInvoices, dailySettlements]);

  // 1. Calculations for Financial Dashboard
  const outstandingAP = vendorInvoices
    .filter(inv => inv.status === 'Unpaid')
    .reduce((sum, inv) => sum + inv.amount, 0);

  const outstandingAR = retailInvoices
    .filter(inv => inv.status === 'Pending Reconciliation')
    .reduce((sum, inv) => sum + inv.amount, 0);

  const totalRevenue = retailInvoices
    .reduce((sum, inv) => sum + inv.amount, 0);

  const totalCOGS = totalRevenue * 0.85; // Est. 85% COGS for gadget retail margin (15%)
  const grossProfit = totalRevenue - totalCOGS;
  const netProfit = grossProfit - (totalRevenue * 0.05); // Est. 5% operating expenses

  const totalInventoryValue = warehouseItems.reduce((sum, item) => {
    const product = products.find(p => p.id === item.productId);
    return sum + (item.quantity * (product ? product.price : 0));
  }, 0);

  // 2. Action: Process Accounts Payable (AP Payment to Vendor)
  const handlePayVendor = (invoice: VendorInvoice) => {
    if (cashPosition < invoice.amount) {
      alert('Dana Kas Erajaya tidak mencukupi untuk melakukan transfer pelunasan.');
      return;
    }

    const apDoc = '1000000' + (Math.floor(Math.random() * 9000) + 1000);

    // Update Vendor Invoice status
    setVendorInvoices(prev => prev.map(inv => 
      inv.id === invoice.id ? { ...inv, status: 'Paid', sapAPDoc: apDoc } : inv
    ));

    // Deduct cash position
    setCashPosition(prev => prev - invoice.amount);

    // Log Activity
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleString('sv-SE'),
      division: 'Finance',
      user: userName,
      action: 'Accounts Payable Payment',
      details: `Melunasi tagihan supplier ${invoice.invoiceNumber} ke ${invoice.vendor} sebesar Rp ${invoice.amount.toLocaleString('id-ID')} [SAP FI Document: ${apDoc}].`
    };
    setActivityLogs([newLog, ...activityLogs]);

    // Print Payment receipt
    handlePrintAPPaymentPDF({ ...invoice, status: 'Paid', sapAPDoc: apDoc });
  };

  // 3. Action: Process Accounts Receivable Reconciliation (Verify Store Cashier Settlement)
  const handleReconcileSettlement = (setObj: DailySettlement) => {
    const reconcileDoc = '1800000' + (Math.floor(Math.random() * 9000) + 1000);
    const arDoc = '1400000' + (Math.floor(Math.random() * 9000) + 1000);

    // Mark daily settlement as Verified
    setDailySettlements(prev => prev.map(s => 
      s.id === setObj.id ? { ...s, status: 'Verified', sapReconcileDoc: reconcileDoc } : s
    ));

    const totalSettledAmount = setObj.cashAmount + setObj.edcAmount + setObj.qrisAmount;

    // Add cash to cash position
    setCashPosition(prev => prev + totalSettledAmount);

    // Mark corresponding Retail Invoices as Reconciled
    setRetailInvoices(prev => prev.map(inv => 
      inv.storeName === setObj.storeName && inv.status === 'Pending Reconciliation'
        ? { ...inv, status: 'Reconciled', sapARDoc: arDoc }
        : inv
    ));

    // Log Activity
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleString('sv-SE'),
      division: 'Finance',
      user: userName,
      action: 'Accounts Receivable Reconcile',
      details: `Memverifikasi setoran kasir harian ${setObj.storeName} sebesar Rp ${totalSettledAmount.toLocaleString('id-ID')} [SAP Reconcile Doc: ${reconcileDoc}]. Piutang AR ditutup.`
    };
    setActivityLogs([newLog, ...activityLogs]);
  };

  const handlePrintAPPaymentPDF = (invoice: VendorInvoice) => {
    const htmlContent = `
      <div class="header">
        <div class="logo-area">
          <div class="logo-title">PT ERAJAYA SWASEMBADA TBK</div>
          <div class="logo-sub">Central Finance Plaza - Jakarta</div>
        </div>
        <div>
          <div class="doc-title" style="color: #0d9488;">BANK TRANSFER PAYMENT RECEIPT</div>
          <div class="doc-number">PAY-AP-${invoice.invoiceNumber}</div>
        </div>
      </div>

      <div class="details-grid">
        <div class="details-block">
          <h4>Pengirim (Debitur):</h4>
          <p><strong>PT Erajaya Swasembada Tbk</strong></p>
          <p>Rekening Utama: BCA - 021-9988-221</p>
        </div>
        <div class="details-block">
          <h4>Penerima (Kreditur):</h4>
          <p><strong>${invoice.vendor}</strong></p>
          <p>Corporate Bank Account</p>
        </div>
      </div>

      <div class="details-grid" style="margin-top: 10px;">
        <div class="details-block">
          <p>Referensi Invoice: ${invoice.invoiceNumber}</p>
          <p>No. Purchase Order: ${invoice.poNumber}</p>
        </div>
        <div class="details-block">
          <p>Tanggal Transaksi: ${new Date().toLocaleDateString('id-ID')}</p>
          <p>Status: LUNAS / PAID (TRANSFER BERHASIL)</p>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Deskripsi Pembayaran</th>
            <th class="text-right">Nominal Transfer</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>Pelunasan tagihan atas pembelian persediaan gadget impor sesuai kontrak ${invoice.poNumber}</td>
            <td class="text-right font-bold font-mono text-teal-600" style="font-size: 13px;">Rp ${invoice.amount.toLocaleString('id-ID')}</td>
          </tr>
        </tbody>
      </table>

      <div class="stamp" style="border-color: #0d9488; color: #0d9488;">BANK TRANSFER SUCCESS - SAP FI</div>

      <div class="footer">
        Resi transfer bank resmi ini dikeluarkan secara terintegrasi oleh Modul SAP S/4HANA Finance (FI) Erajaya Group.
      </div>
    `;
    printInvoice(`Bukti Bayar ${invoice.invoiceNumber}`, htmlContent);
  };

  const handleExportGL = () => {
    // Generate mock General Ledger entries for export
    const journalEntries = [
      { Tanggal: '2026-06-26', Jurnal: 'Persediaan CDC (D) / Hutang Dagang (K)', Nominal: 249990000, Keterangan: 'GR PO-2026-0001' },
      { Tanggal: '2026-06-26', Jurnal: 'Hutang Dagang (D) / Kas Bank (K)', Nominal: 249990000, Keterangan: 'Pelunasan Apple Inc. AP' },
      { Tanggal: '2026-06-27', Jurnal: 'Kas Toko (D) / Pendapatan Ritel (K)', Nominal: 124995000, Keterangan: 'Sales iBox Grandindo' }
    ];
    exportToCSV(journalEntries, `General_Ledger_Erajaya_${new Date().toISOString().split('T')[0]}`);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-ewhite p-6 rounded-2xl border border-borderTheme shadow-soft">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-teal-500/10 text-teal-600 flex items-center justify-center flex-shrink-0">
            <Activity className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-text-primary">Modul Financial Accounting (SAP FI)</h2>
            <p className="text-xs text-text-secondary">Pusat Keuangan Erajaya (Kantor Pusat). Proses Invoice AP, Rekonsiliasi AR Toko, Buku Besar, dan Laba Rugi.</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportGL}
            className="px-3.5 py-2 border border-borderTheme hover:bg-bg-primary text-text-primary text-xs font-semibold rounded-xl flex items-center gap-2 transition-all"
          >
            <Download className="w-4 h-4 text-text-secondary" />
            <span>Ekspor Buku Besar (Excel)</span>
          </button>
        </div>
      </div>

      {/* Navigation Sub-Tabs */}
      <div className="flex border-b border-borderTheme gap-1 pb-px">
        <button
          onClick={() => setActiveSubTab('dashboard')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeSubTab === 'dashboard' ? 'border-teal-600 text-teal-600' : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          Financial Dashboard
        </button>
        <button
          onClick={() => setActiveSubTab('ap')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeSubTab === 'ap' ? 'border-teal-600 text-teal-600' : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          <span>Accounts Payable (AP)</span>
          {vendorInvoices.filter(i => i.status === 'Unpaid').length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-teal-600 text-white text-[9px] font-bold">
              {vendorInvoices.filter(i => i.status === 'Unpaid').length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveSubTab('ar')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all flex items-center gap-2 ${
            activeSubTab === 'ar' ? 'border-teal-600 text-teal-600' : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          <span>Accounts Receivable (AR)</span>
          {dailySettlements.filter(s => s.status === 'Pending Verification').length > 0 && (
            <span className="px-1.5 py-0.5 rounded-full bg-amber-500 text-white text-[9px] font-bold">
              {dailySettlements.filter(s => s.status === 'Pending Verification').length}
            </span>
          )}
        </button>
        <button
          onClick={() => setActiveSubTab('gl')}
          className={`px-4 py-2.5 text-xs font-bold border-b-2 transition-all ${
            activeSubTab === 'gl' ? 'border-teal-600 text-teal-600' : 'border-transparent text-text-secondary hover:text-text-primary'
          }`}
        >
          General Ledger & Laba Rugi
        </button>
      </div>

      {/* Subtab 1: Financial Dashboard */}
      {activeSubTab === 'dashboard' && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Cash Position */}
            <div className="bg-ewhite p-5 rounded-2xl border border-borderTheme shadow-soft flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-text-secondary uppercase tracking-wider block">Cash Position</span>
                <p className="text-sm sm:text-base font-extrabold text-teal-600 font-mono">Rp {cashPosition.toLocaleString('id-ID')}</p>
              </div>
              <div className="p-3 bg-teal-50 dark:bg-teal-950/20 text-teal-600 rounded-xl">
                <DollarSign className="w-5 h-5" />
              </div>
            </div>

            {/* Total Revenue */}
            <div className="bg-ewhite p-5 rounded-2xl border border-borderTheme shadow-soft flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-text-secondary uppercase tracking-wider block">Revenue Today</span>
                <p className="text-sm sm:text-base font-extrabold text-text-primary font-mono">Rp {totalRevenue.toLocaleString('id-ID')}</p>
              </div>
              <div className="p-3 bg-bg-primary text-text-secondary rounded-xl">
                <Activity className="w-5 h-5" />
              </div>
            </div>

            {/* Outstanding AP */}
            <div className="bg-ewhite p-5 rounded-2xl border border-borderTheme shadow-soft flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-text-secondary uppercase tracking-wider block">Outstanding AP</span>
                <p className="text-sm sm:text-base font-extrabold text-ered font-mono">Rp {outstandingAP.toLocaleString('id-ID')}</p>
              </div>
              <div className="p-3 bg-red-50 dark:bg-red-950/20 text-ered rounded-xl">
                <AlertCircle className="w-5 h-5" />
              </div>
            </div>

            {/* Total Inventory Value */}
            <div className="bg-ewhite p-5 rounded-2xl border border-borderTheme shadow-soft flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] font-extrabold text-text-secondary uppercase tracking-wider block">Inventory Value</span>
                <p className="text-sm sm:text-base font-extrabold text-amber-600 font-mono">Rp {totalInventoryValue.toLocaleString('id-ID')}</p>
              </div>
              <div className="p-3 bg-amber-50 dark:bg-amber-950/20 text-amber-600 rounded-xl">
                <Archive className="w-5 h-5" />
              </div>
            </div>
          </div>

          {/* SAP KPI Ratio Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-ewhite p-4 rounded-xl border border-borderTheme text-xs space-y-1.5">
              <span className="text-text-secondary">Gross Profit Margin (15% Est.)</span>
              <p className="font-extrabold text-text-primary text-sm font-mono">Rp {grossProfit.toLocaleString('id-ID')}</p>
            </div>
            <div className="bg-ewhite p-4 rounded-xl border border-borderTheme text-xs space-y-1.5">
              <span className="text-text-secondary">Net Profit Margin (10% Est.)</span>
              <p className="font-extrabold text-text-primary text-sm font-mono">Rp {netProfit.toLocaleString('id-ID')}</p>
            </div>
            <div className="bg-ewhite p-4 rounded-xl border border-borderTheme text-xs space-y-1.5">
              <span className="text-text-secondary">DSO (Days Sales Outstanding)</span>
              <p className="font-extrabold text-green-600 text-sm font-mono">1.2 Hari</p>
            </div>
          </div>
        </div>
      )}

      {/* Subtab 2: Accounts Payable (AP - Vendor Invoice Verification) */}
      {activeSubTab === 'ap' && (
        <div className="bg-ewhite rounded-2xl border border-borderTheme shadow-soft overflow-hidden">
          <div className="p-5 border-b border-borderTheme flex justify-between items-center">
            <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
              Antrean Vendor Invoice (Accounts Payable Verification)
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-bg-primary text-text-secondary text-[10px] font-bold uppercase tracking-wider border-b border-borderTheme">
                  <th className="p-3.5">No. Invoice Vendor</th>
                  <th className="p-3.5">No. PO Kontrak</th>
                  <th className="p-3.5">Supplier Principal</th>
                  <th className="p-3.5 text-center">Verifikasi 3-Way Match</th>
                  <th className="p-3.5">Nilai Tagihan</th>
                  <th className="p-3.5">SAP FI Doc</th>
                  <th className="p-3.5 text-center">Status Bayar</th>
                  <th className="p-3.5 text-right">Aksi SAP FI</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderTheme">
                {vendorInvoices.map(invoice => {
                  const po = purchaseOrders.find(p => p.poNumber === invoice.poNumber);
                  const poQty = po ? po.items.reduce((sum, item) => sum + item.quantity, 0) : 0;
                  const qc = qcLogs.find(q => q.poNumber === invoice.poNumber);
                  const grQty = qc ? qc.items.reduce((sum, item) => sum + item.quantityPassed, 0) : undefined;
                  const failedQty = qc ? qc.items.reduce((sum, item) => sum + item.quantityFailed, 0) : 0;

                  return (
                    <tr key={invoice.id} className="hover:bg-bg-primary/50 transition-all">
                      <td className="p-3.5 font-bold text-text-primary">{invoice.invoiceNumber}</td>
                      <td className="p-3.5 font-mono text-text-secondary">{invoice.poNumber}</td>
                      <td className="p-3.5 text-text-primary font-medium">{invoice.vendor}</td>
                      <td className="p-3.5">
                        <div className="flex flex-col items-center justify-center space-y-1">
                          <div className="flex gap-2 text-[10px] text-text-secondary font-mono">
                            <span>PO Qty: {poQty}</span>
                            <span>|</span>
                            <span>GR Qty: {grQty !== undefined ? grQty : 'Belum GR'}</span>
                          </div>
                          {grQty !== undefined ? (
                            failedQty > 0 ? (
                              <span className="px-2 py-0.5 rounded bg-amber-50 text-amber-700 font-extrabold border border-amber-200 text-[9px]">
                                ⚠️ Selisih {failedQty} Unit Cacat (Debit Memo Terbit)
                              </span>
                            ) : (
                              <span className="px-2 py-0.5 rounded bg-green-50 text-green-700 font-extrabold border border-green-200 text-[9px] flex items-center gap-1">
                                ✓ Cocok (PO = GR = Invoice)
                              </span>
                            )
                          ) : (
                            <span className="px-2 py-0.5 rounded bg-slate-50 text-text-secondary font-bold border border-borderTheme text-[9px]">
                              Menunggu Penerimaan Gudang
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="p-3.5 text-text-primary font-extrabold font-mono">Rp {invoice.amount.toLocaleString('id-ID')}</td>
                      <td className="p-3.5 font-mono text-[11px]">
                        {invoice.sapAPDoc ? (
                          <span className="text-teal-600 font-bold">{invoice.sapAPDoc}</span>
                        ) : (
                          <span className="text-text-secondary italic">Draft Jurnal</span>
                        )}
                      </td>
                      <td className="p-3.5 text-center">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          invoice.status === 'Paid' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-red-100 text-red-800'
                        }`}>
                          {invoice.status === 'Paid' ? 'Paid (Lunas)' : 'Unpaid (Belum Lunas)'}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        {invoice.status === 'Unpaid' ? (
                          <button
                            onClick={() => handlePayVendor(invoice)}
                            className="px-4 py-1.5 bg-teal-600 hover:bg-teal-700 text-white font-semibold rounded-xl text-xs shadow-sm transition-all"
                          >
                            Proses Pelunasan Tagihan
                          </button>
                        ) : (
                          <span className="text-[10px] text-green-600 font-bold uppercase tracking-wider flex items-center justify-end gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>Bank Settled</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subtab 3: Accounts Receivable (AR - Store Reconciliation) */}
      {activeSubTab === 'ar' && (
        <div className="bg-ewhite rounded-2xl border border-borderTheme shadow-soft overflow-hidden">
          <div className="p-5 border-b border-borderTheme flex justify-between items-center">
            <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
              Antrean Rekonsiliasi Kas Toko Ritel (Accounts Receivable Settlement)
            </h3>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-bg-primary text-text-secondary text-[10px] font-bold uppercase tracking-wider border-b border-borderTheme">
                  <th className="p-3.5">Tanggal Setoran</th>
                  <th className="p-3.5">Nama Toko Ritel</th>
                  <th className="p-3.5">Tunai (Cash)</th>
                  <th className="p-3.5">Debit/Kredit EDC</th>
                  <th className="p-3.5">QRIS / Digital</th>
                  <th className="p-3.5">Total Setoran</th>
                  <th className="p-3.5">SAP FI Doc</th>
                  <th className="p-3.5">Status Verifikasi</th>
                  <th className="p-3.5 text-right">Aksi Audit Rekonsiliasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-borderTheme">
                {dailySettlements.map(setObj => {
                  const total = setObj.cashAmount + setObj.edcAmount + setObj.qrisAmount;
                  return (
                    <tr key={setObj.id} className="hover:bg-bg-primary/50 transition-all">
                      <td className="p-3.5 text-text-secondary font-mono text-[11px]">{setObj.date}</td>
                      <td className="p-3.5 font-bold text-text-primary">{setObj.storeName}</td>
                      <td className="p-3.5 font-mono text-text-secondary">Rp {setObj.cashAmount.toLocaleString('id-ID')}</td>
                      <td className="p-3.5 font-mono text-text-secondary">Rp {setObj.edcAmount.toLocaleString('id-ID')}</td>
                      <td className="p-3.5 font-mono text-text-secondary">Rp {setObj.qrisAmount.toLocaleString('id-ID')}</td>
                      <td className="p-3.5 font-extrabold text-text-primary font-mono">Rp {total.toLocaleString('id-ID')}</td>
                      <td className="p-3.5 font-mono text-[11px]">
                        {setObj.sapReconcileDoc ? (
                          <span className="text-amber-600 font-bold">{setObj.sapReconcileDoc}</span>
                        ) : (
                          <span className="text-text-secondary italic">Draft Audit</span>
                        )}
                      </td>
                      <td className="p-3.5">
                        <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                          setObj.status === 'Verified' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-amber-100 text-amber-800'
                        }`}>
                          {setObj.status}
                        </span>
                      </td>
                      <td className="p-3.5 text-right">
                        {setObj.status === 'Pending Verification' ? (
                          <button
                            onClick={() => handleReconcileSettlement(setObj)}
                            className="px-4 py-1.5 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded-xl text-xs shadow-sm transition-all"
                          >
                            Cocokkan & Verifikasi
                          </button>
                        ) : (
                          <span className="text-[10px] text-green-600 font-bold uppercase tracking-wider flex items-center justify-end gap-1">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            <span>AR Reconciled</span>
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Subtab 4: General Ledger & Laba Rugi */}
      {activeSubTab === 'gl' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* General Ledger entries */}
          <div className="lg:col-span-2 bg-ewhite rounded-2xl border border-borderTheme shadow-soft overflow-hidden">
            <div className="p-5 border-b border-borderTheme flex justify-between items-center">
              <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
                Jurnal Akuntansi Buku Besar SAP (General Ledger Journal)
              </h3>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="bg-bg-primary text-text-secondary text-[10px] font-bold uppercase tracking-wider border-b border-borderTheme">
                    <th className="p-3.5">Tanggal</th>
                    <th className="p-3.5">Jurnal Akuntansi (Debitur / Kreditur)</th>
                    <th className="p-3.5">Keterangan Transaksi</th>
                    <th className="p-3.5 text-right">Nominal Jurnal</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-borderTheme">
                  {/* Journal entries matching our current logs */}
                  <tr>
                    <td className="p-3.5 text-text-secondary font-mono">2026-06-26</td>
                    <td className="p-3.5">
                      <div className="font-semibold text-text-primary">Persediaan CDC (D)</div>
                      <div className="text-text-secondary ml-3">Hutang Dagang Vendor (K)</div>
                    </td>
                    <td className="p-3.5 text-text-secondary">Goods Receipt PO-2026-0001</td>
                    <td className="p-3.5 text-right font-mono font-bold text-text-primary">Rp 249.990.000</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 text-text-secondary font-mono">2026-06-26</td>
                    <td className="p-3.5">
                      <div className="font-semibold text-text-primary">Hutang Dagang Vendor (D)</div>
                      <div className="text-text-secondary ml-3">Kas Utama Bank (K)</div>
                    </td>
                    <td className="p-3.5 text-text-secondary">Pelunasan Tagihan Apple Inc. AP</td>
                    <td className="p-3.5 text-right font-mono font-bold text-text-primary">Rp 249.990.000</td>
                  </tr>
                  <tr>
                    <td className="p-3.5 text-text-secondary font-mono">2026-06-27</td>
                    <td className="p-3.5">
                      <div className="font-semibold text-text-primary">Kas Utama Bank (D)</div>
                      <div className="text-text-secondary ml-3">Pendapatan Ritel Toko (K)</div>
                    </td>
                    <td className="p-3.5 text-text-secondary">Rekonsiliasi Kasir Toko iBox AR</td>
                    <td className="p-3.5 text-right font-mono font-bold text-text-primary">Rp 124.995.000</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Income Statement (Laba Rugi) */}
          <div className="lg:col-span-1 bg-ewhite p-5 rounded-2xl border border-borderTheme shadow-soft space-y-4">
            <div className="pb-3 border-b border-borderTheme">
              <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
                Laporan Laba Rugi Konsolidasi (P&L Statement)
              </h3>
            </div>

            <div className="space-y-3.5 text-xs">
              <div className="flex justify-between items-center pb-2 border-b border-borderTheme/50">
                <span className="text-text-secondary">Pendapatan Penjualan Ritel</span>
                <span className="font-bold text-text-primary font-mono">Rp {totalRevenue.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-borderTheme/50 text-red-500">
                <span>Harga Pokok Penjualan (HPP / COGS)</span>
                <span className="font-bold font-mono">Rp {totalCOGS.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-borderTheme/50 font-bold text-green-600 bg-green-50 dark:bg-green-950/20 px-2 py-1.5 rounded-lg">
                <span>Laba Kotor (Gross Profit)</span>
                <span className="font-mono">Rp {grossProfit.toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between items-center pb-2 border-b border-borderTheme/50 text-red-500">
                <span>Biaya Operasional & Pajak (5%)</span>
                <span className="font-bold font-mono">Rp {(totalRevenue * 0.05).toLocaleString('id-ID')}</span>
              </div>
              <div className="flex justify-between items-center font-bold text-base text-teal-600 bg-teal-50 dark:bg-teal-950/20 px-2 py-2 rounded-lg">
                <span>Laba Bersih (Net Profit)</span>
                <span className="font-mono">Rp {netProfit.toLocaleString('id-ID')}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
