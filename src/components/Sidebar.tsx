import React from 'react';
import { 
  LayoutDashboard, 
  ShoppingCart, 
  ClipboardCheck, 
  Boxes, 
  Store, 
  HelpCircle, 
  LogOut, 
  User,
  Activity
} from 'lucide-react';

interface SidebarProps {
  user: {
    name: string;
    role: 'Admin' | 'Division' | 'Store';
    division: 'Admin' | 'Warehouse' | 'QC' | 'Purchasing' | 'Store' | 'Finance';
  };
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onLogout: () => void;
}

export default function Sidebar({ user, activeTab, setActiveTab, onLogout }: SidebarProps) {
  // Define menu items
  const menuItems = [
    { id: 'dashboard', label: 'Dasbor Utama', icon: LayoutDashboard, roles: ['Admin', 'Division', 'Store'] },
    { id: 'purchasing', label: 'Pengadaan (MM)', icon: ShoppingCart, roles: ['Admin'], divisions: ['Purchasing'] },
    { id: 'qc', label: 'Pemeriksaan Mutu (QM)', icon: ClipboardCheck, roles: ['Admin'], divisions: ['QC'] },
    { id: 'warehouse', label: 'Manajemen Gudang (WM)', icon: Boxes, roles: ['Admin'], divisions: ['Warehouse'] },
    { id: 'store', label: 'Penjualan Ritel (SD)', icon: Store, roles: ['Admin'], divisions: ['Store'] },
    { id: 'finance', label: 'Keuangan Pusat (FI)', icon: Activity, roles: ['Admin'], divisions: ['Finance'] },
    { id: 'profile', label: 'Pengguna & Katalog', icon: User, roles: ['Admin', 'Division', 'Store'] },
    { id: 'guide', label: 'Panduan SOP', icon: HelpCircle, roles: ['Admin', 'Division', 'Store'] },
  ];

  // Filter menu items by user permissions
  const filteredMenu = menuItems.filter(item => {
    // Admin has access to all
    if (user.role === 'Admin') return true;
    
    // Check specific division
    if (user.role === 'Division' && item.divisions && item.divisions.includes(user.division)) {
      return true;
    }
    
    // Check specific store
    if (user.role === 'Store' && item.id === 'store') {
      return true;
    }
    
    // Shared tabs (Dashboard, Profile, Guide)
    return item.roles.includes(user.role) && !item.divisions && item.id !== 'store';
  });

  return (
    <aside className="w-64 bg-bg-secondary border-r border-borderTheme flex flex-col justify-between h-screen fixed left-0 top-0 z-20 no-print transition-all">
      {/* Branding */}
      <div>
        <div className="p-4 border-b border-borderTheme flex flex-col items-center justify-center gap-2 bg-white dark:bg-slate-900">
          <img src="/logo.png" className="h-14 w-auto object-contain" alt="StockFlow Logo" />
          <div className="text-center">
            <span className="text-[9px] font-bold text-ered uppercase tracking-wider block">Erajaya Group</span>
          </div>
        </div>

        {/* User Quick Info */}
        <div className="p-4 mx-4 my-4 bg-bg-primary rounded-xl border border-borderTheme flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-epurple text-white font-bold flex items-center justify-center text-sm shadow-inner uppercase">
            {user.name.charAt(0)}
          </div>
          <div className="overflow-hidden">
            <h3 className="text-xs font-bold text-text-primary truncate">{user.name}</h3>
            <span className="text-[9px] text-text-secondary font-semibold uppercase tracking-wider block mt-0.5">
              {user.division === 'Admin' ? 'Super Admin' : `Div. ${user.division}`}
            </span>
          </div>
        </div>

        {/* Menu Navigation */}
        <nav className="px-4 space-y-1.5">
          {filteredMenu.map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all ${
                  isActive 
                    ? 'bg-epurple text-white shadow-md' 
                    : 'text-text-secondary hover:text-text-primary hover:bg-bg-primary'
                }`}
              >
                <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-text-secondary'}`} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Logout Footer */}
      <div className="p-4 border-t border-borderTheme">
        <button
          onClick={onLogout}
          className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl text-xs font-semibold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/20 transition-all"
        >
          <LogOut className="w-4 h-4" />
          <span>Keluar Sistem</span>
        </button>
      </div>
    </aside>
  );
}
