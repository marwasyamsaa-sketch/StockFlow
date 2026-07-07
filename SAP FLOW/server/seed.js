import { 
  Product, 
  User, 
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
} from './models.js';

export async function seedDatabase() {
  console.log('Memeriksa ketersediaan data awal (seeding)...');

  // 1. Seed Products
  const productCount = await Product.count();
  if (productCount === 0) {
    console.log('Seeding katalog produk...');
    await Product.bulkCreate([
      { id: 'prod-1', name: 'Apple iPhone 15 Pro Max 256GB', brand: 'Apple', sku: 'AAPL-IP15PM-256', category: 'Smartphone', price: 24999000, iconName: 'Smartphone' },
      { id: 'prod-2', name: 'Apple Watch Series 9 GPS 45mm', brand: 'Apple', sku: 'AAPL-WATCH9-45', category: 'IoT', price: 7999000, iconName: 'Watch' },
      { id: 'prod-3', name: 'Apple AirPods Pro 2nd Gen USB-C', brand: 'Apple', sku: 'AAPL-AIRPODSP2', category: 'Accessories', price: 4299000, iconName: 'Headphones' },
      { id: 'prod-4', name: 'Samsung Galaxy S24 Ultra 512GB', brand: 'Samsung', sku: 'SMSG-S24U-512', category: 'Smartphone', price: 21999000, iconName: 'Smartphone' },
      { id: 'prod-5', name: 'Samsung Galaxy Buds2 Pro', brand: 'Samsung', sku: 'SMSG-BUDS2P', category: 'Accessories', price: 2799000, iconName: 'Headphones' },
      { id: 'prod-6', name: 'Xiaomi 14 Ultra 512GB', brand: 'Xiaomi', sku: 'XIAO-14U-512', category: 'Smartphone', price: 18999000, iconName: 'Smartphone' },
      { id: 'prod-7', name: 'Xiaomi Smart Band 8 Active', brand: 'Xiaomi', sku: 'XIAO-BAND8A', category: 'IoT', price: 549000, iconName: 'Watch' }
    ]);
  }

  // 2. Seed Users
  const userCount = await User.count();
  if (userCount === 0) {
    console.log('Seeding data user karyawan...');
    await User.bulkCreate([
      { id: 'u-1', name: 'Siti', email: 'siti.purchasing@erajaya.com', division: 'Purchasing', role: 'Purchasing Specialist / Buyer' },
      { id: 'u-2', name: 'Andi', email: 'andi.qc@erajaya.com', division: 'Quality Control', role: 'Quality Control (QC) Inspector' },
      { id: 'u-3', name: 'Budi', email: 'budi.warehouse@erajaya.com', division: 'Warehouse CDC', role: 'Warehouse Operator' },
      { id: 'u-4', name: 'Rina', email: 'rina.finance@erajaya.com', division: 'Finance', role: 'Finance & Accounting Specialist' },
      { id: 'u-5', name: 'Staf Toko iBox', email: 'ibox.grandindo.store@erajaya.com', division: 'Retail Store', role: 'Store Cashier & Retail Admin' },
      { id: 'u-6', name: 'Logistics Director', email: 'admin@erajaya.com', division: 'Admin', role: 'Super Admin / Director' }
    ]);
  }

  // 3. Seed Purchase Requisitions
  const prCount = await PurchaseRequisition.count();
  if (prCount === 0) {
    console.log('Seeding Purchase Requisitions...');
    await PurchaseRequisition.bulkCreate([
      { id: 'pr-1', prNumber: 'PR-2026-0001', storeName: 'iBox Grandindo', productId: 'prod-1', productName: 'Apple iPhone 15 Pro Max 256GB', quantity: 10, date: '2026-06-24', status: 'Converted to PO' },
      { id: 'pr-2', prNumber: 'PR-2026-0002', storeName: 'Erafone MKG', productId: 'prod-4', productName: 'Samsung Galaxy S24 Ultra 512GB', quantity: 15, date: '2026-06-28', status: 'Pending PO' }
    ]);
  }

  // 4. Seed Purchase Orders
  const poCount = await PurchaseOrder.count();
  if (poCount === 0) {
    console.log('Seeding Purchase Orders...');
    await PurchaseOrder.bulkCreate([
      {
        id: 'po-1',
        poNumber: 'PO-2026-0001',
        prNumber: 'PR-2026-0001',
        vendor: 'Apple Inc. Cupertino',
        date: '2026-06-25',
        status: 'Completed',
        items: JSON.stringify([{ productId: 'prod-1', productName: 'Apple iPhone 15 Pro Max 256GB', quantity: 10 }]),
        sapMatDocGR: '5000000001',
        sapMatDocGI: '4900000001'
      },
      {
        id: 'po-2',
        poNumber: 'PO-2026-0002',
        vendor: 'Samsung Electronics Indonesia',
        date: '2026-06-27',
        status: 'QC Inspected',
        items: JSON.stringify([{ productId: 'prod-4', productName: 'Samsung Galaxy S24 Ultra 512GB', quantity: 20 }]),
        sapMatDocGR: '5000000002'
      },
      {
        id: 'po-3',
        poNumber: 'PO-2026-0003',
        vendor: 'Xiaomi Technology Ltd',
        date: '2026-06-29',
        status: 'Pending GR',
        items: JSON.stringify([{ productId: 'prod-6', productName: 'Xiaomi 14 Ultra 512GB', quantity: 15 }])
      }
    ]);
  }

  // 5. Seed QC Logs
  const qcCount = await QCLog.count();
  if (qcCount === 0) {
    console.log('Seeding QC Logs...');
    await QCLog.bulkCreate([
      {
        id: 'qc-1',
        poNumber: 'PO-2026-0001',
        date: '2026-06-26',
        inspector: 'Quality Control Inspector',
        items: JSON.stringify([{ productId: 'prod-1', productName: 'Apple iPhone 15 Pro Max 256GB', quantityPassed: 10, quantityFailed: 0 }]),
        sapQMLot: '0100000001'
      }
    ]);
  }

  // 6. Seed Warehouse CDC items
  const whCount = await WarehouseItem.count();
  if (whCount === 0) {
    console.log('Seeding stok Gudang CDC...');
    await WarehouseItem.bulkCreate([
      {
        productId: 'prod-1',
        sku: 'AAPL-IP15PM-256',
        name: 'Apple iPhone 15 Pro Max 256GB',
        category: 'Smartphone',
        quantity: 35,
        rackLocation: 'Cage A-01',
        serialNumbers: JSON.stringify(Array.from({ length: 35 }, (_, i) => `IMEI-AAPL-IP15PM-${2000 + i}`))
      },
      {
        productId: 'prod-4',
        sku: 'SMSG-S24U-512',
        name: 'Samsung Galaxy S24 Ultra 512GB',
        category: 'Smartphone',
        quantity: 15,
        rackLocation: 'Rack B-04',
        serialNumbers: JSON.stringify(Array.from({ length: 15 }, (_, i) => `IMEI-SMSG-S24U-${3000 + i}`))
      }
    ]);
  }

  // 7. Seed Store Replenishments
  const repCount = await StoreReplenishment.count();
  if (repCount === 0) {
    console.log('Seeding Store Replenishments...');
    await StoreReplenishment.bulkCreate([
      {
        id: 'rep-1',
        storeId: 'ibox.grandindo',
        storeName: 'iBox Grandindo',
        date: '2026-06-26',
        status: 'Received',
        items: JSON.stringify([{ productId: 'prod-1', productName: 'Apple iPhone 15 Pro Max 256GB', quantity: 5 }]),
        deliveryOrderNumber: 'DO-2026-0001'
      }
    ]);
  }

  // 8. Seed Store Inventory Items
  const storeInvCount = await StoreInventoryItem.count();
  if (storeInvCount === 0) {
    console.log('Seeding inventaris toko ritel...');
    await StoreInventoryItem.bulkCreate([
      {
        storeId: 'ibox.grandindo',
        productId: 'prod-1',
        productName: 'Apple iPhone 15 Pro Max 256GB',
        quantity: 5,
        serialNumbers: JSON.stringify(['IMEI-AAPL-IP15PM-1001', 'IMEI-AAPL-IP15PM-1002', 'IMEI-AAPL-IP15PM-1003', 'IMEI-AAPL-IP15PM-1004', 'IMEI-AAPL-IP15PM-1005'])
      }
    ]);
  }

  // 9. Seed Vendor Invoices
  const vendorInvCount = await VendorInvoice.count();
  if (vendorInvCount === 0) {
    console.log('Seeding tagihan vendor (AP)...');
    await VendorInvoice.bulkCreate([
      { id: 'vi-1', invoiceNumber: 'INV-AP-10001', poNumber: 'PO-2026-0001', vendor: 'Apple Inc. Cupertino', amount: 249990000, date: '2026-06-26', status: 'Paid', sapAPDoc: '1000000001', actualGRQuantity: 10, matchedStatus: 'Matched' },
      { id: 'vi-2', invoiceNumber: 'INV-AP-10002', poNumber: 'PO-2026-0002', vendor: 'Samsung Electronics Indonesia', amount: 439980000, date: '2026-06-28', status: 'Unpaid', actualGRQuantity: 20, matchedStatus: 'Matched' }
    ]);
  }

  // 10. Seed Retail Invoices
  const retailInvCount = await RetailInvoice.count();
  if (retailInvCount === 0) {
    console.log('Seeding invoice ritel (AR)...');
    await RetailInvoice.bulkCreate([
      { id: 'ri-1', billingNumber: 'BIL-AR-90001', storeName: 'iBox Grandindo', amount: 124995000, date: '2026-06-27', status: 'Reconciled', sapARDoc: '1400000001' }
    ]);
  }

  // 11. Seed Daily Settlements
  const setCount = await DailySettlement.count();
  if (setCount === 0) {
    console.log('Seeding Daily Settlements...');
    await DailySettlement.bulkCreate([
      { id: 'set-1', storeName: 'iBox Grandindo', date: '2026-06-27', cashAmount: 24999000, edcAmount: 99996000, qrisAmount: 0, status: 'Verified', sapReconcileDoc: '1800000001' }
    ]);
  }

  // 12. Seed Activity Logs
  const logCount = await ActivityLog.count();
  if (logCount === 0) {
    console.log('Seeding log aktivitas awal...');
    await ActivityLog.bulkCreate([
      { id: 'log-1', timestamp: '2026-06-25 09:00:00', division: 'Purchasing', user: 'Purchasing Specialist / Buyer', action: 'Purchase Order', details: 'Membuat PO-2026-0001 ke Apple Inc. Cupertino sebanyak 10 unit iPhone.' },
      { id: 'log-2', timestamp: '2026-06-26 10:15:00', division: 'Warehouse', user: 'Warehouse Operator', action: 'Goods Receipt', details: 'Melakukan Goods Receipt untuk PO-2026-0001 [SAP Material Document: 5000000001].' },
      { id: 'log-3', timestamp: '2026-06-26 11:30:00', division: 'QC', user: 'Quality Control Inspector', action: 'Quality Inspection', details: 'Menyelesaikan inspeksi PO-2026-0001 [SAP QM Lot: 0100000001]: 10 unit lolos.' },
      { id: 'log-4', timestamp: '2026-06-26 14:00:00', division: 'Warehouse', user: 'Warehouse Operator', action: 'Putaway', details: 'Menyelesaikan Putaway PO-2026-0001 ke rak Cage A-01.' },
      { id: 'log-5', timestamp: '2026-06-26 15:45:00', division: 'Finance', user: 'Finance & Accounting Specialist', action: 'Accounts Payable Payment', details: 'Melunasi tagihan supplier Apple Inc. [SAP FI Document: 1000000001].' }
    ]);
  }

  console.log('✅ Seeding database selesai sukses.');
}
