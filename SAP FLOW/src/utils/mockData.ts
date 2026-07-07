export interface Product {
  id: string;
  name: string;
  brand: string;
  sku: string;
  category: 'Smartphone' | 'Accessories' | 'IoT';
  price: number;
  iconName: string;
}

export interface PurchaseRequisition {
  id: string;
  prNumber: string;
  storeName: string;
  productId: string;
  productName: string;
  quantity: number;
  date: string;
  status: 'Pending PO' | 'Converted to PO';
}

export interface PurchaseOrder {
  id: string;
  poNumber: string;
  prNumber?: string;
  vendor: string;
  date: string;
  status: 'Pending GR' | 'Pending QC' | 'QC Inspected' | 'Completed';
  items: {
    productId: string;
    productName: string;
    quantity: number;
  }[];
  sapMatDocGR?: string; // Material Document (Goods Receipt) - e.g. 5000000001
  sapMatDocGI?: string; // Material Document (Goods Issue) - e.g. 4900000001
}

export interface QCLog {
  id: string;
  poNumber: string;
  date: string;
  inspector: string;
  items: {
    productId: string;
    productName: string;
    quantityPassed: number;
    quantityFailed: number;
    notes?: string;
  }[];
  sapQMLot?: string; // Quality Management Inspection Lot - e.g. 0100000001
}

export interface WarehouseItem {
  productId: string;
  sku: string;
  name: string;
  category: string;
  quantity: number;
  rackLocation: string;
  serialNumbers: string[];
}

export interface StoreReplenishment {
  id: string;
  storeId: string;
  storeName: string;
  date: string;
  status: 'Pending' | 'Shipped' | 'Received';
  items: {
    productId: string;
    productName: string;
    quantity: number;
  }[];
  deliveryOrderNumber?: string;
}

export interface StoreInventoryItem {
  storeId: string;
  productId: string;
  productName: string;
  quantity: number;
  serialNumbers: string[];
}

export interface VendorInvoice {
  id: string;
  invoiceNumber: string;
  poNumber: string;
  vendor: string;
  amount: number;
  date: string;
  status: 'Unpaid' | 'Paid';
  sapAPDoc?: string; // Accounting Document (AP Payment) - e.g. 1000000001
  actualGRQuantity?: number; // GR Quantity from WM for Three-Way Matching
  matchedStatus?: 'Matched' | 'Qty Mismatch' | 'Price Mismatch';
}

export interface RetailInvoice {
  id: string;
  billingNumber: string;
  storeName: string;
  amount: number;
  date: string;
  status: 'Pending Reconciliation' | 'Reconciled';
  sapARDoc?: string; // Accounting Document (AR Posting) - e.g. 1400000001
}

export interface DailySettlement {
  id: string;
  storeName: string;
  date: string;
  cashAmount: number;
  edcAmount: number;
  qrisAmount: number;
  status: 'Pending Verification' | 'Verified';
  sapReconcileDoc?: string; // Accounting Document (AR Reconciliation) - e.g. 1800000001
}

export interface ActivityLog {
  id: string;
  timestamp: string;
  division: 'Purchasing' | 'QC' | 'Warehouse' | 'Store' | 'Admin' | 'Finance';
  user: string;
  action: string;
  details: string;
}

export const INITIAL_PRODUCTS: Product[] = [
  {
    id: 'prod-1',
    name: 'Apple iPhone 15 Pro Max 256GB',
    brand: 'Apple',
    sku: 'AAPL-IP15PM-256',
    category: 'Smartphone',
    price: 24999000,
    iconName: 'Smartphone'
  },
  {
    id: 'prod-2',
    name: 'Apple Watch Series 9 GPS 45mm',
    brand: 'Apple',
    sku: 'AAPL-WATCH9-45',
    category: 'IoT',
    price: 7999000,
    iconName: 'Watch'
  },
  {
    id: 'prod-3',
    name: 'Apple AirPods Pro 2nd Gen USB-C',
    brand: 'Apple',
    sku: 'AAPL-AIRPODSP2',
    category: 'Accessories',
    price: 4299000,
    iconName: 'Headphones'
  },
  {
    id: 'prod-4',
    name: 'Samsung Galaxy S24 Ultra 512GB',
    brand: 'Samsung',
    sku: 'SMSG-S24U-512',
    category: 'Smartphone',
    price: 21999000,
    iconName: 'Smartphone'
  },
  {
    id: 'prod-5',
    name: 'Samsung Galaxy Buds2 Pro',
    brand: 'Samsung',
    sku: 'SMSG-BUDS2P',
    category: 'Accessories',
    price: 2799000,
    iconName: 'Headphones'
  },
  {
    id: 'prod-6',
    name: 'Xiaomi 14 Ultra 512GB',
    brand: 'Xiaomi',
    sku: 'XIAO-14U-512',
    category: 'Smartphone',
    price: 18999000,
    iconName: 'Smartphone'
  },
  {
    id: 'prod-7',
    name: 'Xiaomi Smart Band 8 Active',
    brand: 'Xiaomi',
    sku: 'XIAO-BAND8A',
    category: 'IoT',
    price: 549000,
    iconName: 'Watch'
  }
];

export const INITIAL_PURCHASE_REQUISITIONS: PurchaseRequisition[] = [
  {
    id: 'pr-1',
    prNumber: 'PR-2026-0001',
    storeName: 'iBox Grandindo',
    productId: 'prod-1',
    productName: 'Apple iPhone 15 Pro Max 256GB',
    quantity: 10,
    date: '2026-06-24',
    status: 'Converted to PO'
  },
  {
    id: 'pr-2',
    prNumber: 'PR-2026-0002',
    storeName: 'Erafone MKG',
    productId: 'prod-4',
    productName: 'Samsung Galaxy S24 Ultra 512GB',
    quantity: 15,
    date: '2026-06-28',
    status: 'Pending PO'
  }
];

export const INITIAL_PURCHASE_ORDERS: PurchaseOrder[] = [
  {
    id: 'po-1',
    poNumber: 'PO-2026-0001',
    prNumber: 'PR-2026-0001',
    vendor: 'Apple Inc. Cupertino',
    date: '2026-06-25',
    status: 'Completed',
    items: [
      { productId: 'prod-1', productName: 'Apple iPhone 15 Pro Max 256GB', quantity: 10 }
    ],
    sapMatDocGR: '5000000001',
    sapMatDocGI: '4900000001'
  },
  {
    id: 'po-2',
    poNumber: 'PO-2026-0002',
    vendor: 'Samsung Electronics Indonesia',
    date: '2026-06-27',
    status: 'QC Inspected',
    items: [
      { productId: 'prod-4', productName: 'Samsung Galaxy S24 Ultra 512GB', quantity: 20 }
    ],
    sapMatDocGR: '5000000002'
  },
  {
    id: 'po-3',
    poNumber: 'PO-2026-0003',
    vendor: 'Xiaomi Technology Ltd',
    date: '2026-06-29',
    status: 'Pending GR',
    items: [
      { productId: 'prod-6', productName: 'Xiaomi 14 Ultra 512GB', quantity: 15 }
    ]
  }
];

export const INITIAL_QC_LOGS: QCLog[] = [
  {
    id: 'qc-1',
    poNumber: 'PO-2026-0001',
    date: '2026-06-26',
    inspector: 'Quality Control Inspector',
    items: [
      { productId: 'prod-1', productName: 'Apple iPhone 15 Pro Max 256GB', quantityPassed: 10, quantityFailed: 0 }
    ],
    sapQMLot: '0100000001'
  }
];

export const INITIAL_WAREHOUSE_CDC: WarehouseItem[] = [
  {
    productId: 'prod-1',
    sku: 'AAPL-IP15PM-256',
    name: 'Apple iPhone 15 Pro Max 256GB',
    category: 'Smartphone',
    quantity: 48,
    rackLocation: 'Cage A-01',
    serialNumbers: Array.from({ length: 48 }, (_, i) => `IMEI-AAPL-IP15PM-${1000 + i}`)
  },
  {
    productId: 'prod-3',
    sku: 'AAPL-AIRPODSP2',
    name: 'Apple AirPods Pro 2nd Gen USB-C',
    category: 'Accessories',
    quantity: 100,
    rackLocation: 'Rack B-03',
    serialNumbers: Array.from({ length: 100 }, (_, i) => `SN-AAPL-AP2-${2000 + i}`)
  },
  {
    productId: 'prod-4',
    sku: 'SMSG-S24U-512',
    name: 'Samsung Galaxy S24 Ultra 512GB',
    category: 'Smartphone',
    quantity: 30,
    rackLocation: 'Cage A-02',
    serialNumbers: Array.from({ length: 30 }, (_, i) => `IMEI-SMSG-S24U-${3000 + i}`)
  }
];

export const INITIAL_STORE_REPLENISHMENTS: StoreReplenishment[] = [
  {
    id: 'rep-1',
    storeId: 'ibox.grandindo',
    storeName: 'iBox Grandindo',
    date: '2026-06-27',
    status: 'Received',
    items: [
      { productId: 'prod-1', productName: 'Apple iPhone 15 Pro Max 256GB', quantity: 5 }
    ],
    deliveryOrderNumber: 'DO-2026-0001'
  },
  {
    id: 'rep-2',
    storeId: 'erafone.mkg',
    storeName: 'Erafone MKG',
    date: '2026-06-28',
    status: 'Shipped',
    items: [
      { productId: 'prod-4', productName: 'Samsung Galaxy S24 Ultra 512GB', quantity: 3 }
    ],
    deliveryOrderNumber: 'DO-2026-0002'
  }
];

export const INITIAL_STORE_INVENTORY: StoreInventoryItem[] = [
  {
    storeId: 'ibox.grandindo',
    productId: 'prod-1',
    productName: 'Apple iPhone 15 Pro Max 256GB',
    quantity: 5,
    serialNumbers: ['IMEI-AAPL-IP15PM-1001', 'IMEI-AAPL-IP15PM-1002', 'IMEI-AAPL-IP15PM-1003', 'IMEI-AAPL-IP15PM-1004', 'IMEI-AAPL-IP15PM-1005']
  }
];

// SAP FI - Initial Mock Data
export const INITIAL_VENDOR_INVOICES: VendorInvoice[] = [
  {
    id: 'vi-1',
    invoiceNumber: 'INV-AP-10001',
    poNumber: 'PO-2026-0001',
    vendor: 'Apple Inc. Cupertino',
    amount: 249990000, // 10 units of iPhone
    date: '2026-06-26',
    status: 'Paid',
    sapAPDoc: '1000000001',
    actualGRQuantity: 10,
    matchedStatus: 'Matched'
  },
  {
    id: 'vi-2',
    invoiceNumber: 'INV-AP-10002',
    poNumber: 'PO-2026-0002',
    vendor: 'Samsung Electronics Indonesia',
    amount: 439980000, // 20 units of Samsung
    date: '2026-06-28',
    status: 'Unpaid',
    actualGRQuantity: 20,
    matchedStatus: 'Matched'
  }
];

export const INITIAL_RETAIL_INVOICES: RetailInvoice[] = [
  {
    id: 'ri-1',
    billingNumber: 'BIL-AR-90001',
    storeName: 'iBox Grandindo',
    amount: 124995000, // Sale of 5 units of iPhone
    date: '2026-06-27',
    status: 'Reconciled',
    sapARDoc: '1400000001'
  }
];

export const INITIAL_DAILY_SETTLEMENTS: DailySettlement[] = [
  {
    id: 'set-1',
    storeName: 'iBox Grandindo',
    date: '2026-06-27',
    cashAmount: 24999000,
    edcAmount: 99996000,
    qrisAmount: 0,
    status: 'Verified',
    sapReconcileDoc: '1800000001'
  }
];

export const INITIAL_ACTIVITY_LOGS: ActivityLog[] = [
  {
    id: 'log-1',
    timestamp: '2026-06-24 11:20:00',
    division: 'Store',
    user: 'iBox Grandindo',
    action: 'Create Store Request',
    details: 'Mengajukan Store Request PR-2026-0001 untuk 10 unit iPhone 15 Pro Max.'
  },
  {
    id: 'log-2',
    timestamp: '2026-06-25 10:15:30',
    division: 'Purchasing',
    user: 'Siti',
    action: 'Convert PR to PO',
    details: 'Mengubah PR-2026-0001 menjadi PO-2026-0001 untuk Apple Inc. (10 unit iPhone).'
  },
  {
    id: 'log-3',
    timestamp: '2026-06-26 14:30:12',
    division: 'Warehouse',
    user: 'Budi',
    action: 'Goods Receipt',
    details: 'Menerima pengiriman fisik PO-2026-0001 di Gudang CDC. Dikirim ke antrean Inspeksi QC.'
  },
  {
    id: 'log-4',
    timestamp: '2026-06-26 15:10:00',
    division: 'QC',
    user: 'Andi',
    action: 'Quality Inspection',
    details: 'Menyelesaikan inspeksi PO-2026-0001: 10 unit lolos QC. Mengisi status Putaway CDC.'
  },
  {
    id: 'log-5',
    timestamp: '2026-06-26 16:30:00',
    division: 'Finance',
    user: 'Rina',
    action: 'Invoice Receipt (AP)',
    details: 'Menerima tagihan INV-AP-10001 dari Apple Inc. senilai Rp 249.990.000 atas PO-2026-0001.'
  },
  {
    id: 'log-6',
    timestamp: '2026-06-26 17:00:00',
    division: 'Finance',
    user: 'Rina',
    action: 'Vendor Payment',
    details: 'Melunasi tagihan INV-AP-10001 ke Apple Inc. senilai Rp 249.990.000 via Bank Transfer.'
  }
];
