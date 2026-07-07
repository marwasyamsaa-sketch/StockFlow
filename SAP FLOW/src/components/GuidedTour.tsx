import React, { useState, useEffect } from 'react';
import { Sparkles, X, ArrowRight, ArrowLeft, Play, Eye } from 'lucide-react';

interface GuidedTourProps {
  isOpen: boolean;
  onClose: () => void;
  onNavigateTab: (tab: string) => void;
  user: {
    name: string;
    role: 'Admin' | 'Division' | 'Store';
    division: 'Admin' | 'Warehouse' | 'QC' | 'Purchasing' | 'Store' | 'Finance';
  };
}

export default function GuidedTour({ isOpen, onClose, onNavigateTab, user }: GuidedTourProps) {
  const [currentStep, setCurrentStep] = useState(0);

  // Define steps dynamically based on logged-in user division
  const getStepsForUser = () => {
    const div = user.division;

    if (div === 'Purchasing') {
      return [
        {
          title: 'Pengenalan Modul Purchasing (SAP MM)',
          targetTab: 'purchasing',
          description: 'Halo Siti, selamat datang! Halaman di belakang adalah ruang kerja Anda. Sebagai Purchasing Specialist, Anda bertanggung jawab penuh atas pengadaan barang ke Principal.',
          highlightText: 'Siklus SAP: Procure-to-Pay',
          badge: 'Purchasing 1 dari 3'
        },
        {
          title: 'Melihat & Mengonversi PR (Purchase Requisition)',
          targetTab: 'purchasing',
          description: 'Lihat daftar di sebelah kiri. Permintaan stok dari gerai toko (Demand) akan muncul di sini sebagai PR. Klik tombol "Ubah ke PO" untuk memprosesnya menjadi PO resmi.',
          highlightText: 'Fitur Utama: Konversi PR ke PO',
          badge: 'Purchasing 2 dari 3'
        },
        {
          title: 'Penerbitan PO & Cetak PDF',
          targetTab: 'purchasing',
          description: 'Setelah dikonversi, dokumen PO resmi akan masuk ke daftar sebelah kanan. Klik "Cetak PO (PDF)" untuk mencetak dokumen PO terformat resmi untuk dikirim ke Supplier.',
          highlightText: 'Fitur Utama: Cetak Purchase Order PDF',
          badge: 'Purchasing 3 dari 3'
        }
      ];
    }

    if (div === 'QC') {
      return [
        {
          title: 'Pengenalan Modul Quality Management (SAP QM)',
          targetTab: 'qc',
          description: 'Halo Andi, selamat datang! Ini adalah modul Quality Inspection. Barang dari supplier yang sudah di-GR oleh Gudang akan masuk ke antrean Anda untuk dicek mutunya.',
          highlightText: 'Siklus SAP: Quality Inspection',
          badge: 'QC / QM 1 dari 3'
        },
        {
          title: 'Melakukan Inspeksi Mutu',
          targetTab: 'qc',
          description: 'Klik tombol "Mulai Inspeksi QM" pada antrean barang datang. Pisahkan jumlah unit yang lolos (Unrestricted) vs unit yang defect/rusak (Blocked).',
          highlightText: 'Fitur Utama: Inspeksi Lolos vs Defect',
          badge: 'QC / QM 2 dari 3'
        },
        {
          title: 'Cetak Slip Defect & Pengembalian',
          targetTab: 'qc',
          description: 'Untuk unit yang gagal tes mutu, sistem akan memblokir dan Anda dapat mengeklik "Cetak Slip Defect" untuk lampiran retur barang kembali ke supplier.',
          highlightText: 'Fitur Utama: Cetak Slip Defect PDF',
          badge: 'QC / QM 3 dari 3'
        }
      ];
    }

    if (div === 'Warehouse') {
      return [
        {
          title: 'Pengenalan Modul Gudang CDC (SAP WM)',
          targetTab: 'warehouse',
          description: 'Halo Budi, selamat datang! Sebagai staf CDC, Anda bertanggung jawab mengelola fisik barang masuk, penyimpanan rak, dan pengiriman ke toko retail.',
          highlightText: 'Siklus SAP: Warehouse Management',
          badge: 'Gudang 1. GR'
        },
        {
          title: 'Goods Receipt (GR) PO Datang',
          targetTab: 'warehouse',
          description: 'Buka sub-tab "Goods Receipt (GR)". Ketika truk supplier datang, klik "Konfirmasi Goods Receipt" agar HP masuk ke sistem karantina inspeksi QM.',
          highlightText: 'Fitur Utama: Goods Receipt Confirmation',
          badge: 'Gudang 2. GR'
        },
        {
          title: 'Putaway Penyusunan Rak Bin',
          targetTab: 'warehouse',
          description: 'Setelah barang lolos QC, buka sub-tab "Putaway Rak Bin". Klik "Pilih Lokasi Rak Bin" untuk menyusun HP di rak koordinat spesifik (misal Cage A-01).',
          highlightText: 'Fitur Utama: Putaway Storage Bin',
          badge: 'Gudang 3. Putaway'
        },
        {
          title: 'Goods Issue & Penerbitan Surat Jalan',
          targetTab: 'warehouse',
          description: 'Untuk pengiriman ke toko, buka sub-tab "Goods Issue". Klik "Terbitkan Goods Issue & DO" dan cetak "Surat Jalan (DO) PDF" untuk diserahkan ke kurir.',
          highlightText: 'Fitur Utama: Cetak Delivery Order PDF',
          badge: 'Gudang 4. GI'
        }
      ];
    }

    if (div === 'Store') {
      return [
        {
          title: 'Pengenalan Modul Toko Ritel (SAP SD)',
          targetTab: 'store',
          description: 'Selamat datang! Di sini Anda mengelola pemesanan stok toko (Demand), melayani kasir penjualan HP (POS), dan melakukan penutupan kas harian.',
          highlightText: 'Siklus SAP: Order-to-Cash',
          badge: 'Retail Store 1 dari 4'
        },
        {
          title: 'Membuat Store Request (Demand)',
          targetTab: 'store',
          description: 'Stok toko kosong? Masuk ke sub-tab "Request Stok (Demand)". Pilih HP dan kuantitas, lalu kirim. Ini akan menjadi dokumen PR untuk disetujui Purchasing.',
          highlightText: 'Fitur Utama: Create Store Request',
          badge: 'Retail Store 2 dari 4'
        },
        {
          title: 'POS Kasir Ritel & Nota PDF',
          targetTab: 'store',
          description: 'Gunakan sub-tab "POS Kasir" untuk mencatat penjualan HP langsung ke pelanggan. Masukkan nama pelanggan dan klik "Simpan Penjualan" untuk mencetak Struk Nota PDF.',
          highlightText: 'Fitur Utama: Kasir Ritel POS & Struk PDF',
          badge: 'Retail Store 3 dari 4'
        },
        {
          title: 'Daily Cashier Settlement (Tutup Kas)',
          targetTab: 'store',
          description: 'Di akhir shift, buka sub-tab "Penutupan Kas (Closing)". Input jumlah uang Cash, EDC gesek, dan QRIS hari itu. Cetak "Daily Closing Report (PDF)" untuk disetor ke Finance Pusat.',
          highlightText: 'Fitur Utama: Daily Settlement & Closing PDF',
          badge: 'Retail Store 4 dari 4'
        }
      ];
    }

    if (div === 'Finance') {
      return [
        {
          title: 'Pengenalan Modul Finance (SAP FI) Kantor Pusat',
          targetTab: 'finance',
          description: 'Halo Rina, selamat datang! Di modul Financial Accounting ini, Anda mengontrol seluruh kesehatan keuangan, tagihan vendor (AP), dan rekonsiliasi kasir toko (AR).',
          highlightText: 'Siklus SAP: Financial Accounting (FI)',
          badge: 'Finance 1 dari 4'
        },
        {
          title: 'Financial Dashboard & KPI',
          targetTab: 'finance',
          description: 'Lihat kartu indikator di belakang. Di sini tertera posisi Cash Erajaya, Outstanding AP, Outstanding AR, Gross/Net Profit, DSO, serta Total Inventory Value.',
          highlightText: 'Fitur Utama: Financial Dashboard & KPI',
          badge: 'Finance 2 dari 4'
        },
        {
          title: 'Accounts Payable & Pembayaran Supplier',
          targetTab: 'finance',
          description: 'Buka sub-tab "Accounts Payable (AP)". Di sini ada daftar tagihan vendor. Klik "Proses Pelunasan Tagihan" untuk membayar supplier dan mencetak Bukti Transfer Bank PDF.',
          highlightText: 'Fitur Utama: Invoice Verification & AP Payment',
          badge: 'Finance 3 dari 4'
        },
        {
          title: 'Accounts Receivable & General Ledger',
          targetTab: 'finance',
          description: 'Buka sub-tab "Accounts Receivable (AR)" untuk memverifikasi setoran kasir toko harian (Rekonsiliasi AR). Laporan laba rugi dan jurnal Buku Besar (GL) dapat diunduh di sub-tab GL.',
          highlightText: 'Fitur Utama: Rekonsiliasi AR & Jurnal GL',
          badge: 'Finance 4 dari 4'
        }
      ];
    }

    // Default Super Admin / Admin overview
    return [
      {
        title: 'Selamat Datang di StockFlow S/4HANA ERP!',
        targetTab: 'dashboard',
        description: 'Anda masuk sebagai Super Admin. Anda memiliki akses penuh ke seluruh modul SAP Erajaya. Mari kita pelajari alur integrasi lintas divisinya.',
        highlightText: 'Siklus Terintegrasi SAP: SD, MM, WM, QM, & FI',
        badge: 'Langkah 1 dari 6'
      },
      {
        title: 'Langkah 1: Store Request & Demand (Retail SD)',
        targetTab: 'store',
        description: 'Alur dimulai ketika toko ritel (iBox/Erafone) kehabisan stok gadget. Toko membuat "Store Request" (Demand) yang langsung masuk ke sistem pusat sebagai "Purchase Requisition" (PR).',
        highlightText: 'Tampilan Aktif: Modul Retail (SD) - Request Stok',
        badge: 'Langkah 2 dari 6'
      },
      {
        title: 'Langkah 2: Purchase Requisition ke PO (Purchasing MM)',
        targetTab: 'purchasing',
        description: 'Halaman di belakang beralih ke Purchasing. Di sini, PR dari toko tadi diulas dan diubah menjadi dokumen Purchase Order (PO) resmi ke Supplier Principal (seperti Apple/Samsung).',
        highlightText: 'Tampilan Aktif: Modul Purchasing (MM) - Konversi PR ke PO',
        badge: 'Langkah 3 dari 6'
      },
      {
        title: 'Langkah 3: Goods Receipt & Quality Inspection (Warehouse WM & QC QM)',
        targetTab: 'qc',
        description: 'Ketika barang supplier datang, Gudang melakukan Goods Receipt (GR). Unit HP tersebut langsung dikarantina untuk melewati "Quality Inspection" sebelum di-Putaway ke rak gudang CDC.',
        highlightText: 'Tampilan Aktif: Modul QC (QM) - Inspeksi Mutu',
        badge: 'Langkah 4 dari 6'
      },
      {
        title: 'Langkah 4: POS Sales & Daily Cashier Settlement (Retail SD)',
        targetTab: 'store',
        description: 'Barang yang lolos QC dikirim ke toko ritel. Toko melakukan penjualan ke pelanggan lewat POS Kasir (menerbitkan Billing/Invoice) dan menginput "Daily Cashier Settlement" saat penutupan kas harian.',
        highlightText: 'Tampilan Aktif: Modul Retail (SD) - POS Kasir & Closing',
        badge: 'Langkah 5 dari 6'
      },
      {
        title: 'Langkah 5: AP/AR Financial Posting (Finance FI)',
        targetTab: 'finance',
        description: 'Divisi Finance Kantor Pusat memproses tagihan supplier (Accounts Payable), memverifikasi rekonsiliasi kas masuk toko (Accounts Receivable), serta mencatat Buku Besar (GL) dan Laporan Laba Rugi.',
        highlightText: 'Tampilan Aktif: Modul Finance (FI) - Dashboard & Verifikasi AP/AR',
        badge: 'Langkah 6 dari 6'
      }
    ];
  };

  const steps = getStepsForUser();
  
  // Safety check if step index gets out of bounds during role changes
  useEffect(() => {
    setCurrentStep(0);
  }, [user.division]);

  if (!isOpen || steps.length === 0) return null;

  const stepData = steps[currentStep] || steps[0];

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      const nextIdx = currentStep + 1;
      setCurrentStep(nextIdx);
      onNavigateTab(steps[nextIdx].targetTab);
    } else {
      onClose();
      setCurrentStep(0);
    }
  };

  const handlePrev = () => {
    if (currentStep > 0) {
      const prevIdx = currentStep - 1;
      setCurrentStep(prevIdx);
      onNavigateTab(steps[prevIdx].targetTab);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-end p-6 pointer-events-none no-print">
      {/* Floating Tour Card Widget (Transparent Background) */}
      <div className="bg-white dark:bg-slate-900 border-2 border-purple-500 dark:border-purple-600 rounded-3xl shadow-2xl w-full max-w-md overflow-hidden pointer-events-auto animate-in slide-in-from-bottom-5 duration-300">
        
        {/* Header Ribbon */}
        <div className="bg-gradient-to-r from-[#013C58] via-purple-900 to-[#013C58] p-4 text-white relative">
          <div className="flex justify-between items-center">
            <div className="flex items-center gap-1.5">
              <Sparkles className="w-4 h-4 text-amber-400 animate-pulse" />
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-amber-300">
                {stepData.badge}
              </span>
            </div>
            <button 
              onClick={onClose}
              className="p-1 rounded-full bg-white/10 hover:bg-white/20 text-white transition-all"
              title="Tutup Tur"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>

          <h3 className="text-sm font-extrabold mt-1.5 tracking-tight">
            {stepData.title}
          </h3>
          
          {/* Progress Indicators */}
          <div className="flex gap-1 mt-2.5">
            {steps.map((_, idx) => (
              <div 
                key={idx} 
                className={`h-1 rounded-full transition-all ${
                  idx === currentStep ? 'w-6 bg-amber-400' : idx < currentStep ? 'w-2 bg-white' : 'w-2 bg-white/30'
                }`}
              />
            ))}
          </div>
        </div>

        {/* Card Body Content */}
        <div className="p-4 space-y-3">
          <div className="p-2 bg-purple-50 dark:bg-purple-950/40 rounded-xl border border-purple-200 dark:border-purple-800/40 text-[11px] font-bold text-purple-700 dark:text-purple-300 flex items-center gap-2">
            <Eye className="w-3.5 h-3.5 text-purple-600 dark:text-purple-400 animate-bounce" />
            <span>{stepData.highlightText}</span>
          </div>

          <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
            {stepData.description}
          </p>
        </div>

        {/* Card Footer Controls */}
        <div className="p-3 bg-slate-50 dark:bg-slate-900/90 border-t border-slate-200 dark:border-slate-800 flex justify-between items-center">
          <button
            onClick={onClose}
            className="px-3 py-1.5 text-[11px] font-semibold text-slate-500 hover:text-slate-800 dark:hover:text-white transition-all"
          >
            Lewati
          </button>

          <div className="flex gap-1.5">
            {currentStep > 0 && (
              <button
                onClick={handlePrev}
                className="px-3 py-1.5 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200 text-xs font-bold rounded-xl flex items-center gap-1 hover:bg-slate-100 transition-all"
              >
                <ArrowLeft className="w-3 h-3" />
                <span>Sebelumnya</span>
              </button>
            )}
            <button
              onClick={handleNext}
              className="px-4 py-1.5 bg-[#013C58] hover:bg-[#002f45] text-white text-xs font-bold rounded-xl flex items-center gap-1 shadow-md transition-all"
            >
              <span>{currentStep === steps.length - 1 ? 'Selesai Tur' : 'Lanjut &rarr;'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
}
