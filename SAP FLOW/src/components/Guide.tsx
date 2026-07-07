import React, { useState } from 'react';
import { 
  HelpCircle, 
  ArrowRight, 
  CheckCircle2, 
  FileText, 
  ShieldCheck, 
  Boxes, 
  Store, 
  ShoppingBag,
  Truck,
  Printer,
  Download,
  Search,
  RefreshCw,
  Play,
  Activity
} from 'lucide-react';

interface GuideProps {
  setActiveTab?: (tab: string) => void;
}

export default function Guide({ setActiveTab }: GuideProps) {
  const [activeStep, setActiveStep] = useState(1);
  const [selectedIcon, setSelectedIcon] = useState<string | null>(null);

  // Interactive Live Simulation State inside Guide
  const [simState, setSimState] = useState<{
    poCreated: boolean;
    qcPassed: boolean;
    putawayDone: boolean;
    shipped: boolean;
    sold: boolean;
    financeReconciled: boolean;
  }>({
    poCreated: false,
    qcPassed: false,
    putawayDone: false,
    shipped: false,
    sold: false,
    financeReconciled: false
  });

  const runStepSimulation = (step: number) => {
    if (step === 1) setSimState(prev => ({ ...prev, poCreated: true }));
    if (step === 2) setSimState(prev => ({ ...prev, qcPassed: true }));
    if (step === 3) setSimState(prev => ({ ...prev, putawayDone: true }));
    if (step === 4) setSimState(prev => ({ ...prev, shipped: true }));
    if (step === 5) setSimState(prev => ({ ...prev, sold: true }));
    if (step === 6) setSimState(prev => ({ ...prev, financeReconciled: true }));
  };

  const resetSimulation = () => {
    setSimState({
      poCreated: false,
      qcPassed: false,
      putawayDone: false,
      shipped: false,
      sold: false,
      financeReconciled: false
    });
  };

  const sopSteps = [
    {
      step: 1,
      title: '1. Purchasing & Procurement (SAP MM)',
      division: 'Purchasing',
      user: 'Purchasing Specialist / Buyer (Div. Purchasing)',
      module: 'SAP MM (Materials Management)',
      targetTab: 'purchasing',
      icon: FileText,
      description: 'Langkah awal dimulai dari divisi Purchasing. Ketika stok nasional gadget (misal iPhone) menipis, Purchasing membuat dokumen Purchase Order (PO) resmi untuk diimpor dari Apple Inc.',
      simulatedAction: 'Simulasi Terbitkan PO Baru (PO-2026-0004)',
      badgeColor: 'bg-[#7c3aed]/10 text-[#7c3aed] border-[#7c3aed]/20'
    },
    {
      step: 2,
      title: '2. Quality Inspection & Assurance (SAP MM QA)',
      division: 'Quality Control',
      user: 'Quality Control (QC) Inspector (Div. Quality Control)',
      module: 'SAP MM QA (Quality Assurance)',
      targetTab: 'qc',
      icon: ShieldCheck,
      description: 'Setelah barang impor tiba di logistik, unit tidak boleh langsung dijual. Divisi QC wajib membuka antrean kiriman berdasarkan nomor PO, melakukan inspeksi fisik, dan memisahkan unit lolos dengan unit rusak (defect) ke karantina.',
      simulatedAction: 'Simulasi Lulus Inspeksi QC (49 Unit Lolos, 1 Defect)',
      badgeColor: 'bg-[#2563eb]/10 text-[#2563eb] border-[#2563eb]/20'
    },
    {
      step: 3,
      title: '3. Goods Receipt & Putaway Rak (SAP WM)',
      division: 'Warehouse CDC',
      user: 'Warehouse Operator (Div. Warehouse CDC)',
      module: 'SAP WM (Warehouse Management)',
      targetTab: 'warehouse',
      icon: Boxes,
      description: 'Barang yang lolos inspeksi QC diserahkan ke Gudang Pusat CDC. Staf Gudang melakukan Goods Receipt (konfirmasi stok masuk) and melakukan Putaway, yaitu menyusun barang di rak koordinat spesifik (Storage Bin) seperti Cage A-01.',
      simulatedAction: 'Simulasi Putaway ke Rak Cage A-01',
      badgeColor: 'bg-[#eab308]/10 text-[#ca8a04] border-[#eab308]/20'
    },
    {
      step: 4,
      title: '4. Stock Replenishment & Delivery (SAP SD)',
      division: 'Retail Store & Warehouse CDC',
      user: 'Warehouse Dispatcher (CDC) & Store Manager (Retail Store)',
      module: 'SAP SD (Sales & Distribution) / STO',
      targetTab: 'warehouse',
      icon: Truck,
      description: 'Toko ritel Erafone/iBox yang kehabisan stok mengirimkan permintaan pengisian barang (Replenishment Request) ke CDC. CDC memproses pesanan tersebut, mengemasnya (Picking & Packing), menerbitkan Delivery Order (Surat Jalan), dan mengirimkannya.',
      simulatedAction: 'Simulasi Kirim Stok & Terbitkan Surat Jalan DO',
      badgeColor: 'bg-[#7c3aed]/10 text-[#7c3aed] border-[#7c3aed]/20'
    },
    {
      step: 5,
      title: '5. Goods Receipt Store & Sales (SAP SD)',
      division: 'Retail Store',
      user: 'Store Cashier & Retail Admin (Retail Store)',
      module: 'SAP SD (Sales & Billing)',
      targetTab: 'store',
      icon: Store,
      description: 'Ketika truk pembawa stok sampai di gerai toko ritel, staf toko mencocokkan fisik barang dan melakukan Goods Receipt Toko. Setelah stok masuk, toko siap melayani transaksi penjualan gadget langsung ke konsumen dengan mencetak struk nota.',
      simulatedAction: 'Simulasi Penjualan Ritel Kasir & Struk Nota PDF',
      badgeColor: 'bg-[#ef4444]/10 text-[#ef4444] border-[#ef4444]/20'
    },
    {
      step: 6,
      title: '6. Keuangan & Akuntansi Pusat (SAP FI)',
      division: 'Finance',
      user: 'Finance & Accounting Specialist (Div. Finance)',
      module: 'SAP FI (Financial Accounting)',
      targetTab: 'finance',
      icon: Activity,
      description: 'Divisi Finance memproses Invoice Receipt supplier (AP) untuk pelunasan hutang vendor Principal, merekonsiliasi kas masuk setoran toko ritel (AR) berdasarkan laporan penutupan kas harian POS, serta mencatat Buku Besar (General Ledger) dan Laporan Laba Rugi perusahaan.',
      simulatedAction: 'Simulasi Verifikasi Tagihan AP & Pencatatan Laba Rugi',
      badgeColor: 'bg-teal-100 text-teal-700 border-teal-200'
    }
  ];

  const appIcons = [
    { name: 'Purchase Order (PO)', icon: FileText, desc: 'Dokumen kontrak pembelian barang dari Erajaya ke Principal (misal Apple). Berisi jumlah produk, harga, dan tanggal transaksi.' },
    { name: 'Quality Inspection', icon: ShieldCheck, desc: 'Proses pemeriksaan mutu barang datang. Barang dipisahkan menjadi Unrestricted Stock (layak) dan Blocked Stock (karantina defect).' },
    { name: 'Putaway & GR', icon: Boxes, desc: 'Penerimaan barang fisik ke dalam gudang pusat CDC Erajaya dan penataan letak koordinat rak agar pencarian barang mudah.' },
    { name: 'Delivery Order (DO)', icon: Truck, desc: 'Dokumen Surat Jalan pengantar barang dari gudang pusat CDC ke toko-toko retail (iBox/Erafone) sebagai tanda bukti logistik.' },
    { name: 'Retail Checkout', icon: Store, desc: 'Sistem pencatatan penjualan handphone kasir toko ritel ke konsumen akhir yang memotong persediaan stok toko ritel.' },
    { name: 'Invoice Verification (AP)', icon: FileText, desc: 'Pencocokan tiga arah (Three-Way Matching) antara dokumen PO, Goods Receipt Gudang, dan Invoice Tagihan supplier sebelum dilakukan pembayaran.' },
    { name: 'Daily Settlement (AR)', icon: Activity, desc: 'Proses verifikasi dan rekonsiliasi kas harian setoran gerai ritel (Kas, EDC Bank, QRIS) oleh tim Keuangan Pusat.' },
    { name: 'Export Excel (.csv)', icon: Download, desc: 'Mengunduh seluruh laporan tabular aktif ke dalam format spreadsheet Microsoft Excel.' },
    { name: 'Print PDF', icon: Printer, desc: 'Mencetak dokumen terformat resmi langsung dari browser (PO, Surat Jalan, Struk).' }
  ];

  return (
    <div className="p-8 max-w-6xl mx-auto space-y-8">
      {/* Introduction Header */}
      <div className="bg-ewhite p-6 rounded-2xl shadow-card border border-borderTheme flex items-start gap-4">
        <div className="w-12 h-12 rounded-xl bg-epurple/10 text-epurple flex items-center justify-center flex-shrink-0">
          <HelpCircle className="w-6 h-6" />
        </div>
        <div className="flex-1">
          <h2 className="text-lg font-extrabold text-text-primary mb-1">Pusat Panduan SOP & Simulator Visual Interaktif</h2>
          <p className="text-xs text-text-secondary leading-relaxed">
            Halaman ini memberikan panduan **visual interaktif** mengenai cara kerja sistem SAP ERP Erajaya. Anda dapat menguji coba langsung simulasi setiap langkah alur kerja di bawah ini!
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Interactive SOP Flow Map (Left & Center) */}
        <div className="lg:col-span-2 bg-ewhite p-6 rounded-2xl shadow-card border border-borderTheme space-y-6">
          <div className="flex justify-between items-center pb-4 border-b border-borderTheme">
            <h3 className="text-xs font-extrabold text-text-primary uppercase tracking-wider">
              Peta Alur Rantai Pasok SAP (SOP Interaktif)
            </h3>
            <button
              onClick={resetSimulation}
              className="text-[10px] text-text-secondary hover:text-text-primary flex items-center gap-1 font-semibold transition-all"
            >
              <RefreshCw className="w-3 h-3" />
              <span>Reset Simulasi</span>
            </button>
          </div>

          {/* Stepper Buttons */}
          <div className="flex justify-between items-center relative py-2 px-2">
            <div className="absolute top-1/2 left-4 right-4 h-1 bg-borderTheme -translate-y-1/2 z-0"></div>
            {sopSteps.map(step => {
              const StepIcon = step.icon;
              const isSelected = activeStep === step.step;
              const isSimulated = 
                (step.step === 1 && simState.poCreated) ||
                (step.step === 2 && simState.qcPassed) ||
                (step.step === 3 && simState.putawayDone) ||
                (step.step === 4 && simState.shipped) ||
                (step.step === 5 && simState.sold);

              return (
                <button
                  key={step.step}
                  onClick={() => setActiveStep(step.step)}
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center relative z-10 transition-all ${
                    isSelected 
                      ? 'bg-epurple text-white shadow-lg scale-110 border-2 border-white dark:border-slate-800' 
                      : isSimulated
                      ? 'bg-green-600 text-white shadow-sm'
                      : 'bg-bg-primary text-text-secondary border border-borderTheme'
                  }`}
                  title={step.title}
                >
                  <StepIcon className="w-5 h-5" />
                </button>
              );
            })}
          </div>

          {/* Step Detail & Interactive Action Card */}
          {(() => {
            const currentStepData = sopSteps.find(s => s.step === activeStep)!;
            const StepIcon = currentStepData.icon;
            const isDone = 
              (activeStep === 1 && simState.poCreated) ||
              (activeStep === 2 && simState.qcPassed) ||
              (activeStep === 3 && simState.putawayDone) ||
              (activeStep === 4 && simState.shipped) ||
              (activeStep === 5 && simState.sold) ||
              (activeStep === 6 && simState.financeReconciled);

            return (
              <div className="bg-bg-primary border border-borderTheme rounded-2xl p-6 space-y-5 transition-all">
                <div className="flex flex-wrap items-center justify-between gap-3 pb-3 border-b border-borderTheme/50">
                  <div className="flex items-center gap-2.5">
                    <div className="p-2 rounded-xl bg-epurple/10 text-epurple">
                      <StepIcon className="w-5 h-5" />
                    </div>
                    <h4 className="text-sm font-bold text-text-primary">{currentStepData.title}</h4>
                  </div>
                  <span className={`px-2.5 py-1 text-[10px] font-bold rounded-full border ${currentStepData.badgeColor}`}>
                    {currentStepData.module}
                  </span>
                </div>

                <div className="space-y-3 text-xs">
                  <div>
                    <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block mb-0.5">
                      Peran Jabatan Fungsional (Role):
                    </span>
                    <p className="font-semibold text-text-primary">{currentStepData.user}</p>
                  </div>
                  <div>
                    <span className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block mb-0.5">
                      Deskripsi Alur Kerja:
                    </span>
                    <p className="text-text-secondary leading-relaxed">{currentStepData.description}</p>
                  </div>
                </div>

                {/* Live Action Simulator */}
                <div className="p-4 bg-ewhite border border-borderTheme rounded-2xl space-y-3 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-epurple uppercase tracking-wider flex items-center gap-1.5">
                      <Play className="w-3.5 h-3.5" />
                      <span>Uji Coba Simulasi Langsung:</span>
                    </span>
                    {isDone && (
                      <span className="text-[10px] font-bold text-green-600 flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>Langkah Selesai Simulated</span>
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3">
                    <button
                      onClick={() => runStepSimulation(activeStep)}
                      className={`px-4 py-2 text-xs font-bold rounded-xl flex items-center gap-2 transition-all shadow-sm ${
                        isDone 
                          ? 'bg-green-600 text-white hover:bg-green-700' 
                          : 'bg-epurple hover:bg-epurple-hover text-white'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5" />
                      <span>{currentStepData.simulatedAction}</span>
                    </button>

                    {setActiveTab && (
                      <button
                        onClick={() => setActiveTab(currentStepData.targetTab)}
                        className="px-3.5 py-2 border border-borderTheme hover:bg-bg-primary text-text-primary text-xs font-semibold rounded-xl transition-all"
                      >
                        Buka Module {currentStepData.division} &rarr;
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <button
                    disabled={activeStep === 1}
                    onClick={() => setActiveStep(prev => prev - 1)}
                    className="px-4 py-2 border border-borderTheme text-text-secondary text-xs rounded-xl font-semibold hover:bg-bg-secondary disabled:opacity-40 transition-all"
                  >
                    Sebelumnya
                  </button>
                  <button
                    disabled={activeStep === 6}
                    onClick={() => setActiveStep(prev => prev + 1)}
                    className="px-4 py-2 bg-epurple hover:bg-epurple-hover text-white text-xs rounded-xl font-semibold disabled:opacity-40 flex items-center gap-1.5 transition-all"
                  >
                    <span>Langkah Berikutnya</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })()}
        </div>

        {/* Icon Dictionary (Right Column) */}
        <div className="bg-ewhite p-6 rounded-2xl shadow-card border border-borderTheme space-y-5">
          <div className="pb-4 border-b border-borderTheme">
            <h3 className="text-xs font-extrabold text-text-primary uppercase tracking-wider">
              Kamus Fitur & Ikon Clean
            </h3>
            <p className="text-[10px] text-text-secondary mt-1">
              Klik nama ikon di bawah ini untuk melihat penjelasan fungsinya secara mendetail.
            </p>
          </div>

          <div className="space-y-2.5">
            {appIcons.map(item => {
              const IconComp = item.icon;
              const isSelected = selectedIcon === item.name;
              return (
                <div key={item.name} className="border border-borderTheme rounded-xl overflow-hidden transition-all">
                  <button
                    onClick={() => setSelectedIcon(isSelected ? null : item.name)}
                    className={`w-full flex items-center justify-between p-3 text-xs font-bold text-left transition-all ${
                      isSelected ? 'bg-epurple/5 text-epurple' : 'text-text-primary hover:bg-bg-primary'
                    }`}
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="p-1.5 rounded-lg bg-bg-primary text-text-secondary">
                        <IconComp className="w-4 h-4" />
                      </div>
                      <span>{item.name}</span>
                    </div>
                    <span className="text-[10px] text-text-secondary">{isSelected ? '▲' : '▼'}</span>
                  </button>
                  {isSelected && (
                    <div className="p-3 bg-bg-primary border-t border-borderTheme text-[11px] text-text-secondary leading-relaxed">
                      {item.desc}
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          <div className="p-4 bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-800/40 text-[11px] text-green-700 dark:text-green-400 rounded-xl leading-relaxed space-y-1">
            <h4 className="font-bold flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Sistem Ekspor Terverifikasi</span>
            </h4>
            <p className="text-[10px]">Seluruh laporan dapat langsung diunduh dalam format Excel (.csv) dan dicetak resmi dalam format PDF tanpa kendala.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
