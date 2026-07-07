import { DataTypes } from 'sequelize';
import { getSequelize } from './db.js';

export let Product;
export let User;
export let PurchaseRequisition;
export let PurchaseOrder;
export let QCLog;
export let WarehouseItem;
export let StoreReplenishment;
export let StoreInventoryItem;
export let VendorInvoice;
export let RetailInvoice;
export let DailySettlement;
export let ActivityLog;

export function defineModels() {
  const sequelize = getSequelize();

  Product = sequelize.define('Product', {
    id: { type: DataTypes.STRING, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    brand: { type: DataTypes.STRING, allowNull: false },
    sku: { type: DataTypes.STRING, allowNull: false },
    category: { type: DataTypes.STRING, allowNull: false },
    price: { type: DataTypes.DOUBLE, allowNull: false },
    iconName: { type: DataTypes.STRING }
  }, { timestamps: false });

  User = sequelize.define('User', {
    id: { type: DataTypes.STRING, primaryKey: true },
    name: { type: DataTypes.STRING, allowNull: false },
    email: { type: DataTypes.STRING, allowNull: false, unique: true },
    division: { type: DataTypes.STRING, allowNull: false },
    role: { type: DataTypes.STRING, allowNull: false }
  }, { timestamps: false });

  PurchaseRequisition = sequelize.define('PurchaseRequisition', {
    id: { type: DataTypes.STRING, primaryKey: true },
    prNumber: { type: DataTypes.STRING, allowNull: false },
    storeName: { type: DataTypes.STRING, allowNull: false },
    productId: { type: DataTypes.STRING, allowNull: false },
    productName: { type: DataTypes.STRING, allowNull: false },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    date: { type: DataTypes.STRING, allowNull: false },
    status: { type: DataTypes.STRING, allowNull: false }
  }, { timestamps: false });

  PurchaseOrder = sequelize.define('PurchaseOrder', {
    id: { type: DataTypes.STRING, primaryKey: true },
    poNumber: { type: DataTypes.STRING, allowNull: false },
    prNumber: { type: DataTypes.STRING },
    vendor: { type: DataTypes.STRING, allowNull: false },
    date: { type: DataTypes.STRING, allowNull: false },
    status: { type: DataTypes.STRING, allowNull: false },
    items: { type: DataTypes.TEXT, allowNull: false }, // Disimpan sebagai string JSON
    sapMatDocGR: { type: DataTypes.STRING },
    sapMatDocGI: { type: DataTypes.STRING }
  }, { timestamps: false });

  QCLog = sequelize.define('QCLog', {
    id: { type: DataTypes.STRING, primaryKey: true },
    poNumber: { type: DataTypes.STRING, allowNull: false },
    date: { type: DataTypes.STRING, allowNull: false },
    inspector: { type: DataTypes.STRING, allowNull: false },
    items: { type: DataTypes.TEXT, allowNull: false }, // Disimpan sebagai string JSON
    sapQMLot: { type: DataTypes.STRING }
  }, { timestamps: false });

  WarehouseItem = sequelize.define('WarehouseItem', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    productId: { type: DataTypes.STRING, allowNull: false },
    sku: { type: DataTypes.STRING, allowNull: false },
    name: { type: DataTypes.STRING, allowNull: false },
    category: { type: DataTypes.STRING, allowNull: false },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    rackLocation: { type: DataTypes.STRING, allowNull: false },
    serialNumbers: { type: DataTypes.TEXT, allowNull: false } // Disimpan sebagai string JSON
  }, { timestamps: false });

  StoreReplenishment = sequelize.define('StoreReplenishment', {
    id: { type: DataTypes.STRING, primaryKey: true },
    storeId: { type: DataTypes.STRING, allowNull: false },
    storeName: { type: DataTypes.STRING, allowNull: false },
    date: { type: DataTypes.STRING, allowNull: false },
    status: { type: DataTypes.STRING, allowNull: false },
    items: { type: DataTypes.TEXT, allowNull: false }, // Disimpan sebagai string JSON
    deliveryOrderNumber: { type: DataTypes.STRING }
  }, { timestamps: false });

  StoreInventoryItem = sequelize.define('StoreInventoryItem', {
    id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
    storeId: { type: DataTypes.STRING, allowNull: false },
    productId: { type: DataTypes.STRING, allowNull: false },
    productName: { type: DataTypes.STRING, allowNull: false },
    quantity: { type: DataTypes.INTEGER, allowNull: false },
    serialNumbers: { type: DataTypes.TEXT, allowNull: false } // Disimpan sebagai string JSON
  }, { timestamps: false });

  VendorInvoice = sequelize.define('VendorInvoice', {
    id: { type: DataTypes.STRING, primaryKey: true },
    invoiceNumber: { type: DataTypes.STRING, allowNull: false },
    poNumber: { type: DataTypes.STRING, allowNull: false },
    vendor: { type: DataTypes.STRING, allowNull: false },
    amount: { type: DataTypes.DOUBLE, allowNull: false },
    date: { type: DataTypes.STRING, allowNull: false },
    status: { type: DataTypes.STRING, allowNull: false },
    sapAPDoc: { type: DataTypes.STRING },
    actualGRQuantity: { type: DataTypes.INTEGER },
    matchedStatus: { type: DataTypes.STRING }
  }, { timestamps: false });

  RetailInvoice = sequelize.define('RetailInvoice', {
    id: { type: DataTypes.STRING, primaryKey: true },
    billingNumber: { type: DataTypes.STRING, allowNull: false },
    storeName: { type: DataTypes.STRING, allowNull: false },
    amount: { type: DataTypes.DOUBLE, allowNull: false },
    date: { type: DataTypes.STRING, allowNull: false },
    status: { type: DataTypes.STRING, allowNull: false },
    sapARDoc: { type: DataTypes.STRING }
  }, { timestamps: false });

  DailySettlement = sequelize.define('DailySettlement', {
    id: { type: DataTypes.STRING, primaryKey: true },
    storeName: { type: DataTypes.STRING, allowNull: false },
    date: { type: DataTypes.STRING, allowNull: false },
    cashAmount: { type: DataTypes.DOUBLE, allowNull: false },
    edcAmount: { type: DataTypes.DOUBLE, allowNull: false },
    qrisAmount: { type: DataTypes.DOUBLE, allowNull: false },
    status: { type: DataTypes.STRING, allowNull: false },
    sapReconcileDoc: { type: DataTypes.STRING }
  }, { timestamps: false });

  ActivityLog = sequelize.define('ActivityLog', {
    id: { type: DataTypes.STRING, primaryKey: true },
    timestamp: { type: DataTypes.STRING, allowNull: false },
    division: { type: DataTypes.STRING, allowNull: false },
    user: { type: DataTypes.STRING, allowNull: false },
    action: { type: DataTypes.STRING, allowNull: false },
    details: { type: DataTypes.TEXT, allowNull: false }
  }, { timestamps: false });
}
