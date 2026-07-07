import React, { useState, useEffect } from 'react';
import { Sun, Moon, Bell, Search, Info, HelpCircle, Sparkles } from 'lucide-react';

interface HeaderProps {
  user: {
    name: string;
    role: 'Admin' | 'Division' | 'Store';
    division: 'Admin' | 'Warehouse' | 'QC' | 'Purchasing' | 'Store' | 'Finance';
  };
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onStartTour: () => void;
}

export default function Header({ user, activeTab, setActiveTab, onStartTour }: HeaderProps) {
  const [theme, setTheme] = useState<'light' | 'dark'>('light');
  const [showNotifications, setShowNotifications] = useState(false);

  useEffect(() => {
    const savedTheme = localStorage.getItem('theme') as 'light' | 'dark' | null;
    if (savedTheme) {
      setTheme(savedTheme);
      document.documentElement.setAttribute('data-theme', savedTheme);
      if (savedTheme === 'dark') document.documentElement.classList.add('dark');
    } else {
      localStorage.setItem('theme', 'light');
    }
  }, []);

  const toggleTheme = () => {
    const nextTheme = theme === 'light' ? 'dark' : 'light';
    setTheme(nextTheme);
    localStorage.setItem('theme', nextTheme);
    document.documentElement.setAttribute('data-theme', nextTheme);
    if (nextTheme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const tabTitles: { [key: string]: string } = {
    dashboard: 'Ringkasan Dasbor Utama',
    purchasing: 'Pengadaan & Pembelian (SAP MM)',
    qc: 'Pemeriksaan Mutu & Kualitas (SAP QM)',
    warehouse: 'Manajemen Gudang CDC Pusat (SAP WM)',
    store: 'Penjualan & Stok Toko Ritel (SAP SD)',
    finance: 'Manajemen Keuangan Pusat (SAP FI)',
    profile: 'Profil Pengguna & Katalog Master',
    guide: 'Pusat Panduan SOP Interaktif',
  };

  const notifications = [
    { id: 1, text: 'PO-2026-0003 baru diterbitkan oleh Purchasing.', time: '10 menit yang lalu', unread: true },
    { id: 2, text: 'Peringatan: Stok Samsung S24 Ultra di CDC menipis.', time: '1 jam yang lalu', unread: true },
    { id: 3, text: 'iBox Grandindo mengajukan permintaan stok 10 unit AirPods.', time: '2 jam yang lalu', unread: false },
  ];

  return (
    <header className="h-16 bg-bg-secondary border-b border-borderTheme flex items-center justify-between px-8 fixed top-0 right-0 left-64 z-10 no-print transition-all">
      {/* Title */}
      <div className="flex items-center gap-3">
        <h1 className="text-base font-extrabold text-text-primary tracking-tight">
          {tabTitles[activeTab] || 'StockFlow ERP'}
        </h1>
        <span className="px-2 py-0.5 text-[9px] font-bold bg-ered/10 text-ered rounded-md uppercase tracking-wider">
          Erajaya CDC
        </span>
      </div>

      {/* Utilities */}
      <div className="flex items-center gap-3">
        {/* Interactive Guided Tour Button (MyTelkomsel Onboarding Style) */}
        <button
          onClick={onStartTour}
          className="px-3.5 py-1.5 bg-gradient-to-r from-purple-600 to-[#013C58] hover:opacity-90 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-all shadow-md animate-pulse"
        >
          <Sparkles className="w-3.5 h-3.5 text-amber-300" />
          <span>Tur Panduan Interaktif</span>
        </button>

        {/* Search Mock */}
        <div className="relative w-56 md:block hidden">
          <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-text-secondary">
            <Search className="w-3.5 h-3.5" />
          </span>
          <input
            type="text"
            placeholder="Cari transaksi, IMEI, rak..."
            className="w-full pl-9 pr-4 py-1.5 bg-bg-primary border border-borderTheme text-[11px] rounded-xl outline-none text-text-primary focus:border-epurple transition-all"
          />
        </div>

        {/* Theme Toggle Button */}
        <button
          onClick={toggleTheme}
          className="w-9 h-9 rounded-xl border border-borderTheme hover:bg-bg-primary flex items-center justify-center text-text-secondary transition-all"
          title={theme === 'light' ? 'Ganti ke Mode Gelap' : 'Ganti ke Mode Terang'}
        >
          {theme === 'light' ? (
            <Moon className="w-4 h-4 text-text-secondary" />
          ) : (
            <Sun className="w-4 h-4 text-text-secondary" />
          )}
        </button>

        {/* Notification Bell */}
        <div className="relative">
          <button
            onClick={() => setShowNotifications(!showNotifications)}
            className="w-9 h-9 rounded-xl border border-borderTheme hover:bg-bg-primary flex items-center justify-center text-text-secondary transition-all relative"
          >
            <Bell className="w-4 h-4 text-text-secondary" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-ered rounded-full border border-bg-secondary animate-pulse"></span>
          </button>

          {/* Notifications Dropdown */}
          {showNotifications && (
            <div className="absolute right-0 mt-2.5 w-80 bg-ewhite border border-borderTheme rounded-2xl shadow-card p-4 z-50 text-xs">
              <div className="flex justify-between items-center pb-2.5 border-b border-borderTheme mb-2.5">
                <h4 className="font-bold text-text-primary">Notifikasi Sistem</h4>
                <span className="text-[10px] text-ered font-medium cursor-pointer hover:underline">Tandai dibaca</span>
              </div>
              <div className="space-y-3">
                {notifications.map(notif => (
                  <div key={notif.id} className="flex gap-2.5 items-start cursor-pointer hover:bg-bg-primary p-1.5 rounded-lg transition-all">
                    <div className="mt-0.5">
                      <Info className="w-3.5 h-3.5 text-eblue" />
                    </div>
                    <div className="flex-1">
                      <p className={`text-text-primary ${notif.unread ? 'font-semibold' : ''}`}>
                        {notif.text}
                      </p>
                      <span className="text-[9px] text-text-secondary block mt-0.5">{notif.time}</span>
                    </div>
                    {notif.unread && (
                      <span className="w-1.5 h-1.5 bg-ered rounded-full self-center"></span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* User Badge */}
        <div className="flex items-center gap-2.5 pl-3 border-l border-borderTheme">
          <div className="w-8 h-8 rounded-lg bg-epurple/10 text-epurple font-bold flex items-center justify-center text-xs shadow-inner uppercase">
            {user.name.charAt(0)}
          </div>
          <div className="text-left text-xs md:block hidden">
            <span className="font-bold text-text-primary block leading-tight">{user.name}</span>
            <span className="text-[9px] text-text-secondary font-medium tracking-wide">
              {user.division === 'Admin' ? 'Super Admin' : `Div. ${user.division}`}
            </span>
          </div>
        </div>
      </div>
    </header>
  );
}
