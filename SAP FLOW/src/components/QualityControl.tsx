import React, { useState } from 'react';
import { ShieldCheck, Download, Printer, CheckCircle, AlertTriangle, ArrowRight } from 'lucide-react';
import { PurchaseOrder, QCLog, ActivityLog } from '../utils/mockData';
import { exportToCSV, printInvoice } from '../utils/exportUtils';

interface QualityControlProps {
  purchaseOrders: PurchaseOrder[];
  setPurchaseOrders: React.Dispatch<React.SetStateAction<PurchaseOrder[]>>;
  qcLogs: QCLog[];
  setQcLogs: React.Dispatch<React.SetStateAction<QCLog[]>>;
  activityLogs: ActivityLog[];
  setActivityLogs: React.Dispatch<React.SetStateAction<ActivityLog[]>>;
  userName: string;
}

export default function QualityControl({
  purchaseOrders,
  setPurchaseOrders,
  qcLogs,
  setQcLogs,
  activityLogs,
  setActivityLogs,
  userName
}: QualityControlProps) {
  const [selectedPOId, setSelectedPOId] = useState<string | null>(null);
  const [passedQty, setPassedQty] = useState<number>(0);
  const [failedQty, setFailedQty] = useState<number>(0);
  const [notes, setNotes] = useState('');

  // Find POs ready for QC (In S/4HANA, after Goods Receipt is done, status is 'Pending QC')
  const pendingPOs = purchaseOrders.filter(po => po.status === 'Pending QC');
  const selectedPO = purchaseOrders.find(po => po.id === selectedPOId);

  const handleOpenQC = (po: PurchaseOrder) => {
    setSelectedPOId(po.id);
    const firstItem = po.items[0];
    setPassedQty(firstItem ? firstItem.quantity : 0);
    setFailedQty(0);
    setNotes('');
  };

  const handleSubmitQC = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPO) return;

    const firstItem = selectedPO.items[0];
    if (!firstItem) return;

    const qmLot = '0100000' + (Math.floor(Math.random() * 9000) + 1000);

    // Update PO Status to QC Inspected
    setPurchaseOrders(prev => prev.map(po => 
      po.id === selectedPO.id ? { ...po, status: 'QC Inspected' } : po
    ));

    // Create QC Log
    const newQCLog: QCLog = {
      id: `qc-${Date.now()}`,
      poNumber: selectedPO.poNumber,
      date: new Date().toISOString().split('T')[0],
      inspector: userName,
      items: [
        {
          productId: firstItem.productId,
          productName: firstItem.productName,
          quantityPassed: Number(passedQty),
          quantityFailed: Number(failedQty),
          notes: notes || 'Inspeksi kualitas fisik S/4HANA'
        }
      ],
      sapQMLot: qmLot
    };
    setQcLogs([newQCLog, ...qcLogs]);

    // Add activity log
    const newLog: ActivityLog = {
      id: `log-${Date.now()}`,
      timestamp: new Date().toLocaleString('sv-SE'),
      division: 'QC',
      user: userName,
      action: 'Quality Inspection',
      details: `Menyelesaikan inspeksi PO ${selectedPO.poNumber} [SAP QM Lot: ${qmLot}]: ${passedQty} unit lolos (Unrestricted), ${failedQty} unit cacat (Blocked).`
    };
    setActivityLogs([newLog, ...activityLogs]);

    setSelectedPOId(null);
  };

  const handleExportCSV = () => {
    const dataToExport = qcLogs.map(log => ({
      'No. PO': log.poNumber,
      'Tanggal Inspeksi': log.date,
      'Inspektur': log.inspector,
      'Produk': log.items[0]?.productName || '',
      'Unit Lolos': log.items[0]?.quantityPassed || 0,
      'Unit Defect': log.items[0]?.quantityFailed || 0,
      'Catatan': log.items[0]?.notes || ''
    }));
    exportToCSV(dataToExport, `Laporan_Quality_Inspection_${new Date().toISOString().split('T')[0]}`);
  };

  const handlePrintDefectReport = (log: QCLog) => {
    const item = log.items[0];
    const htmlContent = `
      <div class="header">
        <div class="logo-area">
          <div class="logo-title">PT ERAJAYA SWASEMBADA TBK</div>
          <div class="logo-sub">Quality Management (SAP QM) - CDC Hub</div>
        </div>
        <div>
          <div class="doc-title" style="color: #ef4444;">DEFECT INSPECTION REPORT</div>
          <div class="doc-number">QM-REF-${log.poNumber}</div>
          <div class="doc-number" style="font-size: 10px; color: #475569; text-align: right; margin-top: 2px;">SAP QM Lot: ${log.sapQMLot || 'N/A'}</div>
        </div>
      </div>

      <div class="details-grid">
        <div class="details-block">
          <h4>Data Inspeksi Mutu (SAP QM):</h4>
          <p><strong>No. PO: ${log.poNumber}</strong></p>
          <p>Tanggal Inspeksi: ${log.date}</p>
          <p>Inspektur QC: ${log.inspector}</p>
        </div>
        <div class="details-block">
          <h4>Status Karantina (Blocked Stock):</h4>
          <p style="color: #ef4444; font-weight: bold;">UNIT REJECT / BLOCKED STOCK</p>
          <p>Catatan Temuan: ${item?.notes || '-'}</p>
        </div>
      </div>

      <table>
        <thead>
          <tr>
            <th>Nama Barang / Produk</th>
            <th class="text-right">Unit Lolos (Unrestricted)</th>
            <th class="text-right" style="color: #ef4444;">Unit Defect (Karantina)</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td>${item?.productName}</td>
            <td class="text-right font-bold text-green-600">${item?.quantityPassed} Unit</td>
            <td class="text-right font-bold text-red-500">${item?.quantityFailed} Unit</td>
          </tr>
        </tbody>
      </table>

      <div class="stamp" style="border-color: #ef4444; color: #ef4444;">REJECTED - RETURN TO VENDOR</div>

      <div class="footer">
        Laporan inspeksi mutu ini diterbitkan oleh Modul SAP S/4HANA Quality Management (QM) PT Erajaya Swasembada Tbk.
      </div>
    `;
    printInvoice(`QC Defect Report ${log.poNumber}`, htmlContent);
  };

  return (
    <div className="p-8 max-w-7xl mx-auto space-y-6">
      {/* Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-ewhite p-6 rounded-2xl border border-borderTheme shadow-soft">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-eblue/10 text-eblue flex items-center justify-center flex-shrink-0">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-base font-bold text-text-primary">Modul Quality Management (SAP QM)</h2>
            <p className="text-xs text-text-secondary">Pemeriksaan mutu barang datang hasil Goods Receipt (GR). Pisahkan unit untuk masuk ke rak CDC atau retur vendor.</p>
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
        </div>
      </div>

      {/* QC Form Modal */}
      {selectedPO && (
        <div className="bg-ewhite p-6 rounded-2xl border border-eblue shadow-card space-y-4 animate-in fade-in duration-200">
          <div className="pb-3 border-b border-borderTheme flex justify-between items-center">
            <h3 className="text-sm font-bold text-text-primary">Inspeksi Mutu untuk {selectedPO.poNumber} ({selectedPO.vendor})</h3>
            <span className="text-[10px] bg-eblue/10 text-eblue font-bold px-2 py-0.5 rounded-md">Quality Inspection (SAP QM)</span>
          </div>

          <form onSubmit={handleSubmitQC} className="space-y-4">
            <div className="p-3 bg-bg-primary rounded-xl text-xs space-y-1">
              <span className="text-text-secondary">Barang Diinspeksi:</span>
              <p className="font-bold text-text-primary">{selectedPO.items[0]?.productName} (Total: {selectedPO.items[0]?.quantity} Unit)</p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-green-600 dark:text-green-400 uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <CheckCircle className="w-3.5 h-3.5" />
                  <span>Unit Lolos (Unrestricted Stock)</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max={selectedPO.items[0]?.quantity}
                  value={passedQty}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setPassedQty(val);
                    setFailedQty((selectedPO.items[0]?.quantity || 0) - val);
                  }}
                  className="w-full p-2.5 bg-bg-primary border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-eblue"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-ered uppercase tracking-wider mb-1.5 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  <span>Unit Defect / Rusak (Blocked Stock)</span>
                </label>
                <input
                  type="number"
                  min="0"
                  max={selectedPO.items[0]?.quantity}
                  value={failedQty}
                  onChange={(e) => {
                    const val = Number(e.target.value);
                    setFailedQty(val);
                    setPassedQty((selectedPO.items[0]?.quantity || 0) - val);
                  }}
                  className="w-full p-2.5 bg-bg-primary border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-eblue"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-text-secondary uppercase tracking-wider mb-1.5">
                Catatan Pemeriksaan Fisik
              </label>
              <textarea
                placeholder="Tuliskan jika ada kerusakan box atau aksesoris kurang..."
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                rows={2}
                className="w-full p-2.5 bg-bg-primary border border-borderTheme rounded-xl text-xs text-text-primary outline-none focus:border-eblue"
              ></textarea>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelectedPOId(null)}
                className="px-4 py-2 border border-borderTheme text-text-secondary text-xs rounded-xl font-semibold hover:bg-bg-primary"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 bg-eblue hover:bg-eblue-hover text-white text-xs rounded-xl font-semibold shadow-md"
              >
                Simpan Hasil Inspeksi QM
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Pending QM Inspection Queue */}
      <div className="bg-ewhite rounded-2xl border border-borderTheme shadow-soft overflow-hidden">
        <div className="p-5 border-b border-borderTheme flex justify-between items-center">
          <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
            Antrean Inspeksi Barang Hasil Goods Receipt (Pending Quality Inspection)
          </h3>
          <span className="text-xs text-text-secondary font-medium">{pendingPOs.length} PO Menunggu</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-bg-primary text-text-secondary text-[10px] font-bold uppercase tracking-wider border-b border-borderTheme">
                <th className="p-3.5">No. PO</th>
                <th className="p-3.5">Vendor Supplier</th>
                <th className="p-3.5">Tanggal GR</th>
                <th className="p-3.5">Item Barang</th>
                <th className="p-3.5 text-right">Aksi Inspeksi QM</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderTheme">
              {pendingPOs.map(po => (
                <tr key={po.id} className="hover:bg-bg-primary/50 transition-all">
                  <td className="p-3.5 font-bold text-text-primary">{po.poNumber}</td>
                  <td className="p-3.5 text-text-primary font-medium">{po.vendor}</td>
                  <td className="p-3.5 text-text-secondary font-mono text-[11px]">{po.date}</td>
                  <td className="p-3.5 text-text-primary">
                    {po.items[0]?.productName} ({po.items[0]?.quantity} Unit)
                  </td>
                  <td className="p-3.5 text-right">
                    <button
                      onClick={() => handleOpenQC(po)}
                      className="px-4 py-1.5 bg-eblue hover:bg-eblue-hover text-white text-xs font-semibold rounded-xl shadow-sm transition-all"
                    >
                      Mulai Inspeksi QM
                    </button>
                  </td>
                </tr>
              ))}
              {pendingPOs.length === 0 && (
                <tr>
                  <td colSpan={5} className="p-8 text-center text-text-secondary">
                    Tidak ada antrean kiriman baru hasil Goods Receipt yang menunggu inspeksi QM.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* QM Logs */}
      <div className="bg-ewhite rounded-2xl border border-borderTheme shadow-soft overflow-hidden">
        <div className="p-5 border-b border-borderTheme flex justify-between items-center">
          <h3 className="text-xs font-bold text-text-primary uppercase tracking-wider">
            Riwayat Log Inspeksi Quality Management (SAP QM)
          </h3>
          <span className="text-xs text-text-secondary font-medium">{qcLogs.length} Catatan Selesai</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-bg-primary text-text-secondary text-[10px] font-bold uppercase tracking-wider border-b border-borderTheme">
                <th className="p-3.5">No. PO</th>
                <th className="p-3.5">Tanggal</th>
                <th className="p-3.5">Inspektur</th>
                <th className="p-3.5">Hasil Lolos vs Defect</th>
                <th className="p-3.5">Catatan Temuan</th>
                <th className="p-3.5 text-right">Dokumen Defect</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-borderTheme">
              {qcLogs.map(log => {
                const item = log.items[0];
                return (
                  <tr key={log.id} className="hover:bg-bg-primary/50 transition-all">
                    <td className="p-3.5 font-bold text-text-primary">{log.poNumber}</td>
                    <td className="p-3.5 text-text-secondary font-mono text-[11px]">{log.date}</td>
                    <td className="p-3.5 text-text-primary font-medium">{log.inspector}</td>
                    <td className="p-3.5 font-medium">
                      <span className="text-green-600">{item?.quantityPassed} Lolos (Unrestricted)</span>
                      {item?.quantityFailed ? (
                        <span className="text-ered ml-2">({item.quantityFailed} Cacat - Blocked)</span>
                      ) : null}
                    </td>
                    <td className="p-3.5 text-text-secondary max-w-xs truncate">{item?.notes || '-'}</td>
                    <td className="p-3.5 text-right whitespace-nowrap">
                      {item?.quantityFailed ? (
                        <button
                          onClick={() => handlePrintDefectReport(log)}
                          className="px-3 py-1.5 border border-borderTheme hover:border-ered hover:text-ered rounded-xl text-[11px] font-semibold text-text-secondary inline-flex items-center gap-1.5 transition-all"
                        >
                          <Printer className="w-3.5 h-3.5" />
                          <span>Cetak Slip Defect</span>
                        </button>
                      ) : (
                        <span className="text-[10px] text-green-600 font-semibold uppercase tracking-wider">Perfect Batch</span>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
