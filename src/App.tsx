import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import AdminDashboard from './components/AdminDashboard';
import Purchasing from './components/Purchasing';
import QualityControl from './components/QualityControl';
import WarehouseCDC from './components/WarehouseCDC';
import RetailStore from './components/RetailStore';
import FinanceHO from './components/FinanceHO';
import Profile from './components/Profile';
import Guide from './components/Guide';
import GuidedTour from './components/GuidedTour';

import {
  INITIAL_PRODUCTS,
  INITIAL_PURCHASE_REQUISITIONS,
  INITIAL_PURCHASE_ORDERS,
  INITIAL_QC_LOGS,
  INITIAL_WAREHOUSE_CDC,
  INITIAL_STORE_REPLENISHMENTS,
  INITIAL_STORE_INVENTORY,
  INITIAL_VENDOR_INVOICES,
  INITIAL_RETAIL_INVOICES,
  INITIAL_DAILY_SETTLEMENTS,
  INITIAL_ACTIVITY_LOGS,
  Product,
  PurchaseRequisition,
  PurchaseOrder,
  QCLog,
  WarehouseItem,
  StoreReplenishment,
  StoreInventoryItem,
  VendorInvoice,
  RetailInvoice,
  DailySettlement,
  ActivityLog
} from './utils/mockData';

interface UserState {
  email: string;
  name: string;
  role: 'Admin' | 'Division' | 'Store';
  division: 'Admin' | 'Warehouse' | 'QC' | 'Purchasing' | 'Store' | 'Finance';
}

export default function App() {
  const [user, setUser] = useState<UserState | null>(null);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [isTourOpen, setIsTourOpen] = useState<boolean>(false);

  // Shared Data States
  const [products, setProductsState] = useState<Product[]>(INITIAL_PRODUCTS);
  const [purchaseRequisitions, setPurchaseRequisitionsState] = useState<PurchaseRequisition[]>(INITIAL_PURCHASE_REQUISITIONS);
  const [purchaseOrders, setPurchaseOrdersState] = useState<PurchaseOrder[]>(INITIAL_PURCHASE_ORDERS);
  const [qcLogs, setQcLogsState] = useState<QCLog[]>(INITIAL_QC_LOGS);
  const [warehouseItems, setWarehouseItemsState] = useState<WarehouseItem[]>(INITIAL_WAREHOUSE_CDC);
  const [storeReplenishments, setStoreReplenishmentsState] = useState<StoreReplenishment[]>(INITIAL_STORE_REPLENISHMENTS);
  const [storeInventory, setStoreInventoryState] = useState<StoreInventoryItem[]>(INITIAL_STORE_INVENTORY);
  const [vendorInvoices, setVendorInvoicesState] = useState<VendorInvoice[]>(INITIAL_VENDOR_INVOICES);
  const [retailInvoices, setRetailInvoicesState] = useState<RetailInvoice[]>(INITIAL_RETAIL_INVOICES);
  const [dailySettlements, setDailySettlementsState] = useState<DailySettlement[]>(INITIAL_DAILY_SETTLEMENTS);
  const [activityLogs, setActivityLogsState] = useState<ActivityLog[]>(INITIAL_ACTIVITY_LOGS);

  // Sync data dari Backend
  const refreshAllData = async () => {
    try {
      const resProducts = await fetch('http://localhost:3000/api/products').then(r => r.json());
      setProductsState(resProducts);
      localStorage.setItem('sf_products', JSON.stringify(resProducts));
      
      const resPRs = await fetch('http://localhost:3000/api/purchase-requisitions').then(r => r.json());
      setPurchaseRequisitionsState(resPRs);
      localStorage.setItem('sf_prs', JSON.stringify(resPRs));
      
      const resPOs = await fetch('http://localhost:3000/api/purchase-orders').then(r => r.json());
      setPurchaseOrdersState(resPOs);
      localStorage.setItem('sf_pos', JSON.stringify(resPOs));
      
      const resQC = await fetch('http://localhost:3000/api/qc-logs').then(r => r.json());
      setQcLogsState(resQC);
      localStorage.setItem('sf_qc', JSON.stringify(resQC));
      
      const resWH = await fetch('http://localhost:3000/api/warehouse-items').then(r => r.json());
      setWarehouseItemsState(resWH);
      localStorage.setItem('sf_wh', JSON.stringify(resWH));
      
      const resReps = await fetch('http://localhost:3000/api/store-replenishments').then(r => r.json());
      setStoreReplenishmentsState(resReps);
      localStorage.setItem('sf_reps', JSON.stringify(resReps));
      
      const resStoreInv = await fetch('http://localhost:3000/api/store-inventory-items').then(r => r.json());
      setStoreInventoryState(resStoreInv);
      localStorage.setItem('sf_store_inv', JSON.stringify(resStoreInv));
      
      const resVendorInv = await fetch('http://localhost:3000/api/vendor-invoices').then(r => r.json());
      setVendorInvoicesState(resVendorInv);
      localStorage.setItem('sf_vendor_inv', JSON.stringify(resVendorInv));
      
      const resRetailInv = await fetch('http://localhost:3000/api/retail-invoices').then(r => r.json());
      setRetailInvoicesState(resRetailInv);
      localStorage.setItem('sf_retail_inv', JSON.stringify(resRetailInv));
      
      const resDailySet = await fetch('http://localhost:3000/api/daily-settlements').then(r => r.json());
      setDailySettlementsState(resDailySet);
      localStorage.setItem('sf_daily_set', JSON.stringify(resDailySet));
      
      const resLogs = await fetch('http://localhost:3000/api/activity-logs').then(r => r.json());
      setActivityLogsState(resLogs);
      localStorage.setItem('sf_logs', JSON.stringify(resLogs));
    } catch (err) {
      console.warn('Backend server offline. Menggunakan database memori LocalStorage.');
      const lsProducts = localStorage.getItem('sf_products');
      if (lsProducts) setProductsState(JSON.parse(lsProducts));
      const lsPRs = localStorage.getItem('sf_prs');
      if (lsPRs) setPurchaseRequisitionsState(JSON.parse(lsPRs));
      const lsPOs = localStorage.getItem('sf_pos');
      if (lsPOs) setPurchaseOrdersState(JSON.parse(lsPOs));
      const lsQC = localStorage.getItem('sf_qc');
      if (lsQC) setQcLogsState(JSON.parse(lsQC));
      const lsWH = localStorage.getItem('sf_wh');
      if (lsWH) setWarehouseItemsState(JSON.parse(lsWH));
      const lsReps = localStorage.getItem('sf_reps');
      if (lsReps) setStoreReplenishmentsState(JSON.parse(lsReps));
      const lsStoreInv = localStorage.getItem('sf_store_inv');
      if (lsStoreInv) setStoreInventoryState(JSON.parse(lsStoreInv));
      const lsVendorInv = localStorage.getItem('sf_vendor_inv');
      if (lsVendorInv) setVendorInvoicesState(JSON.parse(lsVendorInv));
      const lsRetailInv = localStorage.getItem('sf_retail_inv');
      if (lsRetailInv) setRetailInvoicesState(JSON.parse(lsRetailInv));
      const lsDailySet = localStorage.getItem('sf_daily_set');
      if (lsDailySet) setDailySettlementsState(JSON.parse(lsDailySet));
      const lsLogs = localStorage.getItem('sf_logs');
      if (lsLogs) setActivityLogsState(JSON.parse(lsLogs));
    }
  };

  useEffect(() => {
    refreshAllData();
    // Jalankan pooling berkala setiap 5 detik agar data tersinkron antar laptop
    const interval = setInterval(refreshAllData, 5000);
    return () => clearInterval(interval);
  }, []);

  // Wrapper untuk menulis perubahan ke server
  const setProducts = async (value: React.SetStateAction<Product[]>) => {
    const next = typeof value === 'function' ? (value as Function)(products) : value;
    setProductsState(next);
    localStorage.setItem('sf_products', JSON.stringify(next));
    try {
      // Bandingkan untuk menghapus produk
      const deleted = products.filter(p => !next.some(n => n.id === p.id));
      for (const p of deleted) {
        await fetch(`http://localhost:3000/api/products/${p.id}`, { method: 'DELETE' });
      }
      // Simpan/tambah produk
      for (const p of next) {
        await fetch('http://localhost:3000/api/products', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(p)
        });
      }
    } catch (e) {}
  };

  const setPurchaseRequisitions = async (value: React.SetStateAction<PurchaseRequisition[]>) => {
    const next = typeof value === 'function' ? (value as Function)(purchaseRequisitions) : value;
    setPurchaseRequisitionsState(next);
    localStorage.setItem('sf_prs', JSON.stringify(next));
    try {
      for (const pr of next) {
        await fetch(`http://localhost:3000/api/purchase-requisitions/${pr.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(pr)
        }).then(async r => {
          if (!r.ok) {
            await fetch('http://localhost:3000/api/purchase-requisitions', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(pr)
            });
          }
        });
      }
    } catch (e) {}
  };

  const setPurchaseOrders = async (value: React.SetStateAction<PurchaseOrder[]>) => {
    const next = typeof value === 'function' ? (value as Function)(purchaseOrders) : value;
    setPurchaseOrdersState(next);
    localStorage.setItem('sf_pos', JSON.stringify(next));
    try {
      for (const po of next) {
        await fetch(`http://localhost:3000/api/purchase-orders/${po.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(po)
        }).then(async r => {
          if (!r.ok) {
            await fetch('http://localhost:3000/api/purchase-orders', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(po)
            });
          }
        });
      }
    } catch (e) {}
  };

  const setQcLogs = async (value: React.SetStateAction<QCLog[]>) => {
    const next = typeof value === 'function' ? (value as Function)(qcLogs) : value;
    setQcLogsState(next);
    localStorage.setItem('sf_qc', JSON.stringify(next));
    try {
      // Cari log baru
      const added = next.filter(l => !qcLogs.some(old => old.id === l.id));
      for (const log of added) {
        await fetch('http://localhost:3000/api/qc-logs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(log)
        });
      }
    } catch (e) {}
  };

  const setWarehouseItems = async (value: React.SetStateAction<WarehouseItem[]>) => {
    const next = typeof value === 'function' ? (value as Function)(warehouseItems) : value;
    setWarehouseItemsState(next);
    localStorage.setItem('sf_wh', JSON.stringify(next));
    try {
      // Deteksi pengurangan/pengeluaran barang
      // Untuk kemudahan, kita kirimkan data rak yang diperbarui
      for (const item of next) {
        await fetch('http://localhost:3000/api/warehouse-items', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item)
        });
      }
    } catch (e) {}
  };

  const setStoreReplenishments = async (value: React.SetStateAction<StoreReplenishment[]>) => {
    const next = typeof value === 'function' ? (value as Function)(storeReplenishments) : value;
    setStoreReplenishmentsState(next);
    localStorage.setItem('sf_reps', JSON.stringify(next));
    try {
      for (const rep of next) {
        await fetch(`http://localhost:3000/api/store-replenishments/${rep.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(rep)
        }).then(async r => {
          if (!r.ok) {
            await fetch('http://localhost:3000/api/store-replenishments', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(rep)
            });
          }
        });
      }
    } catch (e) {}
  };

  const setStoreInventory = async (value: React.SetStateAction<StoreInventoryItem[]>) => {
    const next = typeof value === 'function' ? (value as Function)(storeInventory) : value;
    setStoreInventoryState(next);
    localStorage.setItem('sf_store_inv', JSON.stringify(next));
    try {
      for (const item of next) {
        await fetch('http://localhost:3000/api/store-inventory-items/receive', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(item)
        });
      }
    } catch (e) {}
  };

  const setVendorInvoices = async (value: React.SetStateAction<VendorInvoice[]>) => {
    const next = typeof value === 'function' ? (value as Function)(vendorInvoices) : value;
    setVendorInvoicesState(next);
    localStorage.setItem('sf_vendor_inv', JSON.stringify(next));
    try {
      for (const inv of next) {
        await fetch(`http://localhost:3000/api/vendor-invoices/${inv.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(inv)
        }).then(async r => {
          if (!r.ok) {
            await fetch('http://localhost:3000/api/vendor-invoices', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(inv)
            });
          }
        });
      }
    } catch (e) {}
  };

  const setRetailInvoices = async (value: React.SetStateAction<RetailInvoice[]>) => {
    const next = typeof value === 'function' ? (value as Function)(retailInvoices) : value;
    setRetailInvoicesState(next);
    localStorage.setItem('sf_retail_inv', JSON.stringify(next));
    try {
      for (const inv of next) {
        await fetch(`http://localhost:3000/api/retail-invoices/${inv.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(inv)
        }).then(async r => {
          if (!r.ok) {
            await fetch('http://localhost:3000/api/retail-invoices', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(inv)
            });
          }
        });
      }
    } catch (e) {}
  };

  const setDailySettlements = async (value: React.SetStateAction<DailySettlement[]>) => {
    const next = typeof value === 'function' ? (value as Function)(dailySettlements) : value;
    setDailySettlementsState(next);
    localStorage.setItem('sf_daily_set', JSON.stringify(next));
    try {
      for (const setObj of next) {
        await fetch(`http://localhost:3000/api/daily-settlements/${setObj.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(setObj)
        }).then(async r => {
          if (!r.ok) {
            await fetch('http://localhost:3000/api/daily-settlements', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify(setObj)
            });
          }
        });
      }
    } catch (e) {}
  };

  const setActivityLogs = async (value: React.SetStateAction<ActivityLog[]>) => {
    const next = typeof value === 'function' ? (value as Function)(activityLogs) : value;
    setActivityLogsState(next);
    localStorage.setItem('sf_logs', JSON.stringify(next));
    try {
      // Cari log baru
      const added = next.filter(l => !activityLogs.some(old => old.id === l.id));
      for (const log of added) {
        await fetch('http://localhost:3000/api/activity-logs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(log)
        });
      }
    } catch (e) {}
  };

  const handleLoginSuccess = (loggedInUser: UserState) => {
    setUser(loggedInUser);
    if (loggedInUser.role === 'Admin') {
      setActiveTab('dashboard');
    } else if (loggedInUser.division === 'Purchasing') {
      setActiveTab('purchasing');
    } else if (loggedInUser.division === 'QC') {
      setActiveTab('qc');
    } else if (loggedInUser.division === 'Warehouse') {
      setActiveTab('warehouse');
    } else if (loggedInUser.division === 'Store') {
      setActiveTab('store');
    } else if (loggedInUser.division === 'Finance') {
      setActiveTab('finance');
    } else {
      setActiveTab('dashboard');
    }
    // Automatically trigger Guided Tour for new users!
    setIsTourOpen(true);
  };

  const handleLogout = () => {
    setUser(null);
    setActiveTab('dashboard');
    setIsTourOpen(false);
  };

  if (!user) {
    return <Login onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="min-h-screen bg-bg-primary text-text-primary antialiased font-sans flex">
      {/* Guided Tour Overlay */}
      <GuidedTour
        isOpen={isTourOpen}
        onClose={() => setIsTourOpen(false)}
        onNavigateTab={(tab) => setActiveTab(tab)}
        user={user}
      />

      {/* Sidebar Component */}
      <Sidebar
        user={user}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        onLogout={handleLogout}
      />

      {/* Main Content Layout */}
      <div className="flex-1 pl-64 transition-all">
        {/* Header Component */}
        <Header 
          user={user} 
          activeTab={activeTab} 
          setActiveTab={setActiveTab} 
          onStartTour={() => setIsTourOpen(true)}
        />

        {/* Dynamic Main View */}
        <main className="pt-16 min-h-screen">
          {activeTab === 'dashboard' && (
            <AdminDashboard
              products={products}
              purchaseOrders={purchaseOrders}
              qcLogs={qcLogs}
              warehouseItems={warehouseItems}
              storeReplenishments={storeReplenishments}
              activityLogs={activityLogs}
            />
          )}

          {activeTab === 'purchasing' && (
            <Purchasing
              products={products}
              purchaseRequisitions={purchaseRequisitions}
              setPurchaseRequisitions={setPurchaseRequisitions}
              purchaseOrders={purchaseOrders}
              setPurchaseOrders={setPurchaseOrders}
              activityLogs={activityLogs}
              setActivityLogs={setActivityLogs}
              userName={user.name}
            />
          )}

          {activeTab === 'qc' && (
            <QualityControl
              purchaseOrders={purchaseOrders}
              setPurchaseOrders={setPurchaseOrders}
              qcLogs={qcLogs}
              setQcLogs={setQcLogs}
              activityLogs={activityLogs}
              setActivityLogs={setActivityLogs}
              userName={user.name}
            />
          )}

          {activeTab === 'warehouse' && (
            <WarehouseCDC
              products={products}
              purchaseOrders={purchaseOrders}
              setPurchaseOrders={setPurchaseOrders}
              qcLogs={qcLogs}
              setQcLogs={setQcLogs}
              warehouseItems={warehouseItems}
              setWarehouseItems={setWarehouseItems}
              storeReplenishments={storeReplenishments}
              setStoreReplenishments={setStoreReplenishments}
              activityLogs={activityLogs}
              setActivityLogs={setActivityLogs}
              userName={user.name}
            />
          )}

          {activeTab === 'store' && (
            <RetailStore
              products={products}
              storeReplenishments={storeReplenishments}
              setStoreReplenishments={setStoreReplenishments}
              storeInventory={storeInventory}
              setStoreInventory={setStoreInventory}
              activityLogs={activityLogs}
              setActivityLogs={setActivityLogs}
              userName={user.name}
              purchaseRequisitions={purchaseRequisitions}
              setPurchaseRequisitions={setPurchaseRequisitions}
              retailInvoices={retailInvoices}
              setRetailInvoices={setRetailInvoices}
              dailySettlements={dailySettlements}
              setDailySettlements={setDailySettlements}
            />
          )}

          {activeTab === 'finance' && (
            <FinanceHO
              products={products}
              warehouseItems={warehouseItems}
              vendorInvoices={vendorInvoices}
              setVendorInvoices={setVendorInvoices}
              retailInvoices={retailInvoices}
              setRetailInvoices={setRetailInvoices}
              dailySettlements={dailySettlements}
              setDailySettlements={setDailySettlements}
              activityLogs={activityLogs}
              setActivityLogs={setActivityLogs}
              userName={user.name}
              purchaseOrders={purchaseOrders}
              qcLogs={qcLogs}
            />
          )}

          {activeTab === 'profile' && (
            <Profile
              user={user}
              products={products}
              setProducts={setProducts}
              activityLogs={activityLogs}
              setActivityLogs={setActivityLogs}
            />
          )}

          {activeTab === 'guide' && (
            <Guide setActiveTab={setActiveTab} />
          )}
        </main>
      </div>
    </div>
  );
}