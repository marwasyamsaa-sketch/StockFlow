-- ====================================================================
-- SCRIPT SKEMA DATABASE MYSQL - STOCKFLOW ERP (PT ERAJAYA SWASEMBADA TBK)
-- Modul Terintegrasi: SAP MM, SAP QM, SAP WM, SAP SD, SAP FI
-- Dibuat untuk: Impor langsung di PhpMyAdmin, MySQL Workbench, atau DBeaver
-- ====================================================================

CREATE DATABASE IF NOT EXISTS `stockflow` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `stockflow`;

-- --------------------------------------------------------------------
-- 1. TABEL PRODUCTS (Material Master)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `Products` (
  `id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `brand` VARCHAR(100) NOT NULL,
  `sku` VARCHAR(100) NOT NULL UNIQUE,
  `category` VARCHAR(100) NOT NULL,
  `price` DOUBLE NOT NULL,
  `iconName` VARCHAR(50) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------------------
-- 2. TABEL USERS (Karyawan & Hak Akses SSO)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `Users` (
  `id` VARCHAR(50) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `email` VARCHAR(255) NOT NULL UNIQUE,
  `division` VARCHAR(100) NOT NULL,
  `role` VARCHAR(255) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------------------
-- 3. TABEL PURCHASEREQUISITIONS (PR - Kebutuhan Gerai)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `PurchaseRequisitions` (
  `id` VARCHAR(50) NOT NULL,
  `prNumber` VARCHAR(50) NOT NULL,
  `storeName` VARCHAR(100) NOT NULL,
  `productId` VARCHAR(50) NOT NULL,
  `productName` VARCHAR(255) NOT NULL,
  `quantity` INT NOT NULL,
  `date` VARCHAR(20) NOT NULL,
  `status` VARCHAR(50) NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------------------
-- 4. TABEL PURCHASEORDERS (PO Kontrak Supplier)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `PurchaseOrders` (
  `id` VARCHAR(50) NOT NULL,
  `poNumber` VARCHAR(50) NOT NULL,
  `prNumber` VARCHAR(50) NULL,
  `vendor` VARCHAR(255) NOT NULL,
  `date` VARCHAR(20) NOT NULL,
  `status` VARCHAR(50) NOT NULL,
  `items` TEXT NOT NULL COMMENT 'JSON Array string berisi produk & kuantitas',
  `sapMatDocGR` VARCHAR(50) NULL,
  `sapMatDocGI` VARCHAR(50) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------------------
-- 5. TABEL QCLOGS (Inspeksi Fisik SAP QM)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `QcLogs` (
  `id` VARCHAR(50) NOT NULL,
  `poNumber` VARCHAR(50) NOT NULL,
  `date` VARCHAR(20) NOT NULL,
  `inspector` VARCHAR(255) NOT NULL,
  `items` TEXT NOT NULL COMMENT 'JSON Array string berisi kuantitas passed & failed',
  `sapQMLot` VARCHAR(50) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------------------
-- 6. TABEL WAREHOUSEITEMS (Penyimpanan CDC & Koordinat Rak)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `WarehouseItems` (
  `id` INT AUTO_INCREMENT NOT NULL,
  `productId` VARCHAR(50) NOT NULL,
  `sku` VARCHAR(100) NOT NULL,
  `name` VARCHAR(255) NOT NULL,
  `category` VARCHAR(100) NOT NULL,
  `quantity` INT NOT NULL,
  `rackLocation` VARCHAR(50) NOT NULL,
  `serialNumbers` TEXT NOT NULL COMMENT 'JSON Array string berisi daftar nomor IMEI/serial',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------------------
-- 7. TABEL STOREREPLENISHMENTS (Distribusi Logistik CDC ke Gerai Ritel)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `StoreReplenishments` (
  `id` VARCHAR(50) NOT NULL,
  `storeId` VARCHAR(100) NOT NULL,
  `storeName` VARCHAR(100) NOT NULL,
  `date` VARCHAR(20) NOT NULL,
  `status` VARCHAR(50) NOT NULL,
  `items` TEXT NOT NULL COMMENT 'JSON Array produk yang dikirim',
  `deliveryOrderNumber` VARCHAR(50) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------------------
-- 8. TABEL STOREINVENTORYITEMS (Stok Aktif Toko Ritel)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `StoreInventoryItems` (
  `id` INT AUTO_INCREMENT NOT NULL,
  `storeId` VARCHAR(100) NOT NULL,
  `productId` VARCHAR(50) NOT NULL,
  `productName` VARCHAR(255) NOT NULL,
  `quantity` INT NOT NULL,
  `serialNumbers` TEXT NOT NULL COMMENT 'JSON Array IMEI/serial yang siap discan kasir',
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------------------
-- 9. TABEL VENDORINVOICES (Hutang AP Ke Supplier)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `VendorInvoices` (
  `id` VARCHAR(50) NOT NULL,
  `invoiceNumber` VARCHAR(50) NOT NULL,
  `poNumber` VARCHAR(50) NOT NULL,
  `vendor` VARCHAR(255) NOT NULL,
  `amount` DOUBLE NOT NULL,
  `date` VARCHAR(20) NOT NULL,
  `status` VARCHAR(50) NOT NULL,
  `sapAPDoc` VARCHAR(50) NULL,
  `actualGRQuantity` INT NULL,
  `matchedStatus` VARCHAR(50) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------------------
-- 10. TABEL RETAILINVOICES (Piutang AR Atas Penjualan POS Gerai)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `RetailInvoices` (
  `id` VARCHAR(50) NOT NULL,
  `billingNumber` VARCHAR(50) NOT NULL,
  `storeName` VARCHAR(100) NOT NULL,
  `amount` DOUBLE NOT NULL,
  `date` VARCHAR(20) NOT NULL,
  `status` VARCHAR(50) NOT NULL,
  `sapARDoc` VARCHAR(50) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------------------
-- 11. TABEL DAILYSETTLEMENTS (Setoran Rekonsiliasi Kas POS Harian)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `DailySettlements` (
  `id` VARCHAR(50) NOT NULL,
  `storeName` VARCHAR(100) NOT NULL,
  `date` VARCHAR(20) NOT NULL,
  `cashAmount` DOUBLE NOT NULL,
  `edcAmount` DOUBLE NOT NULL,
  `qrisAmount` DOUBLE NOT NULL,
  `status` VARCHAR(50) NOT NULL,
  `sapReconcileDoc` VARCHAR(50) NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- --------------------------------------------------------------------
-- 12. TABEL ACTIVITYLOGS (Audit Log Sistem)
-- --------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS `ActivityLogs` (
  `id` VARCHAR(50) NOT NULL,
  `timestamp` VARCHAR(50) NOT NULL,
  `division` VARCHAR(50) NOT NULL,
  `user` VARCHAR(255) NOT NULL,
  `action` VARCHAR(255) NOT NULL,
  `details` TEXT NOT NULL,
  PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;
