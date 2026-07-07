import React, { useState } from 'react';
import { 
  Mail, 
  Lock, 
  ArrowRight, 
  ShieldCheck, 
  Briefcase, 
  ShoppingCart, 
  Microscope, 
  Package, 
  Store,
  Activity
} from 'lucide-react';

interface LoginProps {
  onLoginSuccess: (user: {
    email: string;
    name: string;
    role: 'Admin' | 'Division' | 'Store';
    division: 'Admin' | 'Warehouse' | 'QC' | 'Purchasing' | 'Store' | 'Finance';
  }) => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [error, setError] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email || !password) {
      setError('Email dan Password wajib diisi.');
      return;
    }

    if (password !== 'password123') {
      setError('Password salah. Gunakan password default: password123');
      return;
    }

    const cleanEmail = email.trim().toLowerCase();

    // 1. Admin login
    if (cleanEmail === 'admin@erajaya.com') {
      onLoginSuccess({
        email: cleanEmail,
        name: 'Super Admin',
        role: 'Admin',
        division: 'Admin',
      });
      return;
    }

    // 2. Store login: [nama_toko].store@erajaya.com
    const storeRegex = /^([a-z0-9._-]+)\.store@erajaya\.com$/;
    const storeMatch = cleanEmail.match(storeRegex);
    if (storeMatch) {
      const rawStoreName = storeMatch[1];
      const formattedStoreName = rawStoreName
        .split(/[.-]/)
        .map(word => {
          if (word === 'ibox') return 'iBox';
          if (word === 'mkg') return 'MKG';
          return word.charAt(0).toUpperCase() + word.slice(1);
        })
        .join(' ');

      onLoginSuccess({
        email: cleanEmail,
        name: formattedStoreName,
        role: 'Store',
        division: 'Store',
      });
      return;
    }

    // 3. Division login: [nama].[divisi]@erajaya.com
    const divRegex = /^([a-z]+)\.(warehouse|qc|purchasing|finance)@erajaya\.com$/;
    const divMatch = cleanEmail.match(divRegex);
    if (divMatch) {
      const name = divMatch[1].charAt(0).toUpperCase() + divMatch[1].slice(1);
      const rawDiv = divMatch[2];
      
      let division: 'Warehouse' | 'QC' | 'Purchasing' | 'Finance' = 'Warehouse';
      if (rawDiv === 'qc') division = 'QC';
      if (rawDiv === 'purchasing') division = 'Purchasing';
      if (rawDiv === 'finance') division = 'Finance';

      onLoginSuccess({
        email: cleanEmail,
        name: name,
        role: 'Division',
        division: division,
      });
      return;
    }

    setError('Format email tidak valid untuk karyawan Erajaya.');
  };

  const fillQuickLogin = (roleMail: string) => {
    setEmail(roleMail);
    setPassword('password123');
    setError('');
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white dark:bg-slate-950">
      {/* Left Panel: Brand & Hero Background */}
      <div className="relative hidden lg:flex flex-col justify-between p-12 bg-[#013C58] text-white overflow-hidden">
        {/* Background Image Overlay */}
        <div 
          className="absolute inset-0 bg-cover bg-center opacity-45 mix-blend-overlay pointer-events-none"
          style={{ backgroundImage: `url('/hero.jpg')` }}
        ></div>
        <div className="absolute inset-0 bg-gradient-to-t from-[#013C58] via-[#013C58]/80 to-transparent pointer-events-none"></div>

        {/* Top Branding */}
        <div className="relative z-10 flex items-center gap-3">
          <div className="bg-white p-4 rounded-3xl shadow-xl flex items-center justify-center">
            <img src="/logo.png" className="h-16 w-auto object-contain" alt="StockFlow Logo" />
          </div>
        </div>

        {/* Middle Hero Content */}
        <div className="relative z-10 max-w-lg space-y-4 my-auto">
          <h1 className="text-4xl xl:text-5xl font-extrabold tracking-tight leading-tight">
            Sederhanakan operasi gudang Anda.
          </h1>
          <p className="text-slate-300 text-sm xl:text-base leading-relaxed">
            Sistem manajemen inventaris premium yang dirancang untuk PT Erajaya Swasembada Tbk. Kelola pesanan, pantau persediaan di 5 divisi terintegrasi, dan optimalkan rantai pasok Anda dalam satu dasbor intuitif.
          </p>
        </div>

        {/* Footer Copyright & Erajaya Partner Logo */}
        <div className="relative z-10 flex justify-between items-end w-full">
          <div className="text-xs text-slate-300 leading-relaxed">
            © 2026 Logistik StockFlow (Erajaya Group).<br />
            Hak Cipta Dilindungi Undang-Undang.
          </div>
          <div className="bg-white/95 px-3.5 py-2 rounded-2xl shadow-lg flex items-center justify-center border border-white/20 transition-all hover:bg-white">
            <img src="/erajaya_logo.png" className="h-7 w-auto object-contain" alt="Erajaya Logo" />
          </div>
        </div>
      </div>

      {/* Right Panel: Login Form & Demo Cards */}
      <div className="flex flex-col justify-center items-center p-8 sm:p-12 lg:p-16 overflow-y-auto">
        <div className="w-full max-w-md space-y-8">
          {/* Header */}
          <div className="space-y-2">
            <h2 className="text-3xl font-extrabold text-slate-900 dark:text-white tracking-tight">
              Selamat datang kembali
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 dark:text-slate-400">
              Silakan masukkan detail akun Anda untuk masuk.
            </p>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="p-3.5 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-red-600 dark:text-red-400 text-xs rounded-xl flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-red-600"></span>
              <span>{error}</span>
            </div>
          )}

          {/* Form */}
          <form onSubmit={handleLogin} className="space-y-5">
            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Email Karyawan
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Mail className="w-4 h-4" />
                </span>
                <input
                  type="email"
                  placeholder="nama.divisi@erajaya.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-white outline-none focus:border-[#013C58] focus:ring-1 focus:ring-[#013C58] transition-all shadow-sm"
                />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300">
                Kata Sandi (Password)
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center text-slate-400">
                  <Lock className="w-4 h-4" />
                </span>
                <input
                  type="password"
                  placeholder="••••••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-3 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-xl text-sm text-slate-900 dark:text-white outline-none focus:border-[#013C58] focus:ring-1 focus:ring-[#013C58] transition-all shadow-sm"
                />
              </div>
            </div>

            {/* Remember & Forgot */}
            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-slate-600 dark:text-slate-400 cursor-pointer">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="rounded border-slate-300 text-[#013C58] focus:ring-[#013C58]"
                />
                <span>Ingat saya</span>
              </label>
              <a href="#" onClick={(e) => { e.preventDefault(); alert('Password default demo adalah: password123'); }} className="font-medium text-[#013C58] hover:underline dark:text-sky-400">
                Lupa kata sandi?
              </a>
            </div>

            {/* Submit Button */}
            <button
              type="submit"
              className="w-full py-3.5 bg-[#013C58] hover:bg-[#002f45] text-white text-sm font-semibold rounded-xl flex items-center justify-center gap-2 shadow-md transition-all"
            >
              <span>Masuk Sistem</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          {/* Demo Shortcuts Section (Matching Reference Image) */}
          <div className="pt-6 border-t border-slate-200 dark:border-slate-800 space-y-4">
            <h3 className="text-xs font-extrabold text-slate-900 dark:text-white uppercase tracking-wider text-center">
              PINTASAN LOGIN DEMO
            </h3>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {/* Admin */}
              <button
                onClick={() => fillQuickLogin('admin@erajaya.com')}
                className="p-3 border border-slate-200 dark:border-slate-800 hover:border-blue-500 hover:bg-slate-50 dark:hover:bg-slate-900 text-left rounded-2xl transition-all shadow-sm flex items-start gap-3 group"
              >
                <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:bg-blue-500 group-hover:text-white transition-all">
                  <Briefcase className="w-4 h-4" />
                </div>
                <div className="overflow-hidden">
                  <span className="text-xs font-bold text-slate-900 dark:text-white block truncate">Super Admin (Pusat)</span>
                  <span className="text-[10px] text-slate-500 block truncate">admin@erajaya.com</span>
                </div>
              </button>

              {/* Purchasing */}
              <button
                onClick={() => fillQuickLogin('siti.purchasing@erajaya.com')}
                className="p-3 border border-slate-200 dark:border-slate-800 hover:border-purple-500 hover:bg-slate-50 dark:hover:bg-slate-900 text-left rounded-2xl transition-all shadow-sm flex items-start gap-3 group"
              >
                <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:bg-purple-500 group-hover:text-white transition-all">
                  <ShoppingCart className="w-4 h-4" />
                </div>
                <div className="overflow-hidden">
                  <span className="text-xs font-bold text-slate-900 dark:text-white block truncate">Pengadaan (Purchasing)</span>
                  <span className="text-[10px] text-slate-500 block truncate">siti.purchasing@erajaya.com</span>
                </div>
              </button>

              {/* QC */}
              <button
                onClick={() => fillQuickLogin('andi.qc@erajaya.com')}
                className="p-3 border border-slate-200 dark:border-slate-800 hover:border-blue-500 hover:bg-slate-50 dark:hover:bg-slate-900 text-left rounded-2xl transition-all shadow-sm flex items-start gap-3 group"
              >
                <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:bg-blue-500 group-hover:text-white transition-all">
                  <Microscope className="w-4 h-4" />
                </div>
                <div className="overflow-hidden">
                  <span className="text-xs font-bold text-slate-900 dark:text-white block truncate">Pemeriksaan Mutu (QC)</span>
                  <span className="text-[10px] text-slate-500 block truncate">andi.qc@erajaya.com</span>
                </div>
              </button>

              {/* Warehouse */}
              <button
                onClick={() => fillQuickLogin('budi.warehouse@erajaya.com')}
                className="p-3 border border-slate-200 dark:border-slate-800 hover:border-amber-500 hover:bg-slate-50 dark:hover:bg-slate-900 text-left rounded-2xl transition-all shadow-sm flex items-start gap-3 group"
              >
                <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:bg-amber-500 group-hover:text-white transition-all">
                  <Package className="w-4 h-4" />
                </div>
                <div className="overflow-hidden">
                  <span className="text-xs font-bold text-slate-900 dark:text-white block truncate">Gudang CDC (Warehouse)</span>
                  <span className="text-[10px] text-slate-500 block truncate">budi.warehouse@erajaya.com</span>
                </div>
              </button>

              {/* Finance */}
              <button
                onClick={() => fillQuickLogin('rina.finance@erajaya.com')}
                className="p-3 border border-slate-200 dark:border-slate-800 hover:border-teal-500 hover:bg-slate-50 dark:hover:bg-slate-900 text-left rounded-2xl transition-all shadow-sm flex items-start gap-3 group"
              >
                <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:bg-teal-500 group-hover:text-white transition-all">
                  <Activity className="w-4 h-4" />
                </div>
                <div className="overflow-hidden">
                  <span className="text-xs font-bold text-slate-900 dark:text-white block truncate">Keuangan (Finance)</span>
                  <span className="text-[10px] text-slate-500 block truncate">rina.finance@erajaya.com</span>
                </div>
              </button>

              {/* Retail Store */}
              <button
                onClick={() => fillQuickLogin('ibox.grandindo.store@erajaya.com')}
                className="p-3 border border-slate-200 dark:border-slate-800 hover:border-red-500 hover:bg-slate-50 dark:hover:bg-slate-900 text-left rounded-2xl transition-all shadow-sm flex items-start gap-3 group"
              >
                <div className="p-2 rounded-xl bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 group-hover:bg-red-500 group-hover:text-white transition-all">
                  <Store className="w-4 h-4" />
                </div>
                <div className="overflow-hidden">
                  <span className="text-xs font-bold text-slate-900 dark:text-white block truncate">Toko Ritel (iBox)</span>
                  <span className="text-[10px] text-slate-500 block truncate">ibox.grandindo.store@erajaya.com</span>
                </div>
              </button>
            </div>

            <p className="text-[11px] text-slate-500 dark:text-slate-400 text-center font-medium pt-1">
              * Password untuk semua akun adalah: <strong className="text-slate-900 dark:text-white font-bold">password123</strong>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
