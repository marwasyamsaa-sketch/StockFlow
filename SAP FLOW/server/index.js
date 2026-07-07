import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { testConnection, getSequelize } from './db.js';
import { 
  defineModels,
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
import { seedDatabase } from './seed.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// Inisialisasi Database & Jalankan Server
async function startServer() {
  try {
    // 1. Hubungkan database (dengan fallback SQLite jika MySQL mati)
    await testConnection();

    // 2. Deklarasikan Model pada database yang aktif
    defineModels();

    // 3. Sinkronisasikan tabel (buat tabel jika belum ada)
    await getSequelize().sync();
    console.log('✅ Sinkronisasi tabel database selesai.');

    // 4. Masukkan data awal (Seeder)
    await seedDatabase();

    // 5. Jalankan Express Listener
    app.listen(PORT, () => {
      console.log(`🚀 Server Backend StockFlow berjalan di http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error('❌ Gagal menjalankan server backend:', error);
    process.exit(1);
  }
}

// ==========================================
// API ENDPOINTS
// ==========================================

// 1. CASH POSITION (Dihitung Dinamis Sesuai Transaksi Riil)
app.get('/api/cash-position', async (req, res) => {
  try {
    const paidInvoices = await VendorInvoice.findAll({ where: { status: 'Paid' } });
    const verifiedSettlements = await DailySettlement.findAll({ where: { status: 'Verified' } });

    const totalPaid = paidInvoices.reduce((sum, inv) => sum + inv.amount, 0);
    const totalSettled = verifiedSettlements.reduce((sum, s) => sum + (s.cashAmount + s.edcAmount + s.qrisAmount), 0);

    // Kas awal 10 Miliar Rupiah
    const currentCash = 10000000000 - totalPaid + totalSettled;
    res.json({ cashPosition: currentCash });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 2. PRODUCTS (Material Master)
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.findAll();
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const product = await Product.create(req.body);
    res.json(product);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    await Product.destroy({ where: { id: req.params.id } });
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 3. PURCHASE REQUISITIONS (Demand dari Toko)
app.get('/api/purchase-requisitions', async (req, res) => {
  try {
    const prs = await PurchaseRequisition.findAll();
    res.json(prs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/purchase-requisitions', async (req, res) => {
  try {
    const pr = await PurchaseRequisition.create(req.body);
    res.json(pr);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/purchase-requisitions/:id', async (req, res) => {
  try {
    await PurchaseRequisition.update(req.body, { where: { id: req.params.id } });
    const updated = await PurchaseRequisition.findByPk(req.params.id);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. PURCHASE ORDERS (SAP MM PO)
app.get('/api/purchase-orders', async (req, res) => {
  try {
    const pos = await PurchaseOrder.findAll();
    // Parse items dari string JSON
    const posParsed = pos.map(po => {
      const plain = po.toJSON();
      plain.items = JSON.parse(plain.items);
      return plain;
    });
    res.json(posParsed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/purchase-orders', async (req, res) => {
  try {
    const body = { ...req.body };
    if (typeof body.items !== 'string') {
      body.items = JSON.stringify(body.items);
    }
    const po = await PurchaseOrder.create(body);
    const plain = po.toJSON();
    plain.items = JSON.parse(plain.items);
    res.json(plain);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/purchase-orders/:id', async (req, res) => {
  try {
    const body = { ...req.body };
    if (body.items && typeof body.items !== 'string') {
      body.items = JSON.stringify(body.items);
    }
    await PurchaseOrder.update(body, { where: { id: req.params.id } });
    const updated = await PurchaseOrder.findByPk(req.params.id);
    const plain = updated.toJSON();
    plain.items = JSON.parse(plain.items);
    res.json(plain);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 5. QC LOGS (SAP QM Inspeksi)
app.get('/api/qc-logs', async (req, res) => {
  try {
    const logs = await QCLog.findAll();
    const logsParsed = logs.map(log => {
      const plain = log.toJSON();
      plain.items = JSON.parse(plain.items);
      return plain;
    });
    res.json(logsParsed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/qc-logs', async (req, res) => {
  try {
    const body = { ...req.body };
    if (typeof body.items !== 'string') {
      body.items = JSON.stringify(body.items);
    }
    const log = await QCLog.create(body);
    const plain = log.toJSON();
    plain.items = JSON.parse(plain.items);
    res.json(plain);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 6. WAREHOUSE ITEMS (CDC Inventory & Rak)
app.get('/api/warehouse-items', async (req, res) => {
  try {
    const items = await WarehouseItem.findAll();
    const itemsParsed = items.map(item => {
      const plain = item.toJSON();
      plain.serialNumbers = JSON.parse(plain.serialNumbers);
      return plain;
    });
    res.json(itemsParsed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/warehouse-items', async (req, res) => {
  try {
    const body = { ...req.body };
    if (typeof body.serialNumbers !== 'string') {
      body.serialNumbers = JSON.stringify(body.serialNumbers);
    }
    const item = await WarehouseItem.create(body);
    const plain = item.toJSON();
    plain.serialNumbers = JSON.parse(plain.serialNumbers);
    res.json(plain);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Endpoint Putaway / Update Stok Gudang
app.post('/api/warehouse-items/putaway', async (req, res) => {
  try {
    const { productId, sku, name, category, quantity, rackLocation, serialNumbers } = req.body;
    
    // Cari item yang ada di rak yang sama
    const existing = await WarehouseItem.findOne({ where: { productId, rackLocation } });
    
    if (existing) {
      const currentSerials = JSON.parse(existing.serialNumbers);
      const updatedSerials = [...currentSerials, ...serialNumbers];
      
      await existing.update({
        quantity: existing.quantity + quantity,
        serialNumbers: JSON.stringify(updatedSerials)
      });
      
      const plain = existing.toJSON();
      plain.serialNumbers = updatedSerials;
      res.json(plain);
    } else {
      const newItem = await WarehouseItem.create({
        productId,
        sku,
        name,
        category,
        quantity,
        rackLocation,
        serialNumbers: JSON.stringify(serialNumbers)
      });
      const plain = newItem.toJSON();
      plain.serialNumbers = JSON.parse(plain.serialNumbers);
      res.json(plain);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Update bulk stock (misal sewaktu GI / pengeluaran barang)
app.post('/api/warehouse-items/bulk-update', async (req, res) => {
  try {
    const updates = req.body; // Array dari { productId, quantityToDeduct }
    
    for (const update of updates) {
      const items = await WarehouseItem.findAll({ where: { productId: update.productId } });
      let remainingDeduction = update.quantityToDeduct;
      
      for (const item of items) {
        if (remainingDeduction <= 0) break;
        
        if (item.quantity > remainingDeduction) {
          const serials = JSON.parse(item.serialNumbers);
          const updatedSerials = serials.slice(remainingDeduction);
          
          await item.update({
            quantity: item.quantity - remainingDeduction,
            serialNumbers: JSON.stringify(updatedSerials)
          });
          remainingDeduction = 0;
        } else {
          remainingDeduction -= item.quantity;
          await item.destroy(); // Hapus baris jika stok di rak habis total
        }
      }
    }
    res.json({ success: true });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 7. STORE REPLENISHMENTS (Mutasi Stok CDC ke Gerai Ritel)
app.get('/api/store-replenishments', async (req, res) => {
  try {
    const reps = await StoreReplenishment.findAll();
    const repsParsed = reps.map(rep => {
      const plain = rep.toJSON();
      plain.items = JSON.parse(plain.items);
      return plain;
    });
    res.json(repsParsed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/store-replenishments', async (req, res) => {
  try {
    const body = { ...req.body };
    if (typeof body.items !== 'string') {
      body.items = JSON.stringify(body.items);
    }
    const rep = await StoreReplenishment.create(body);
    const plain = rep.toJSON();
    plain.items = JSON.parse(plain.items);
    res.json(plain);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/store-replenishments/:id', async (req, res) => {
  try {
    const body = { ...req.body };
    if (body.items && typeof body.items !== 'string') {
      body.items = JSON.stringify(body.items);
    }
    await StoreReplenishment.update(body, { where: { id: req.params.id } });
    const updated = await StoreReplenishment.findByPk(req.params.id);
    const plain = updated.toJSON();
    plain.items = JSON.parse(plain.items);
    res.json(plain);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 8. STORE INVENTORY ITEMS (Stok di Toko Ritel)
app.get('/api/store-inventory-items', async (req, res) => {
  try {
    const items = await StoreInventoryItem.findAll();
    const itemsParsed = items.map(item => {
      const plain = item.toJSON();
      plain.serialNumbers = JSON.parse(plain.serialNumbers);
      return plain;
    });
    res.json(itemsParsed);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/store-inventory-items/receive', async (req, res) => {
  try {
    const { storeId, productId, productName, quantity, serialNumbers } = req.body;
    const existing = await StoreInventoryItem.findOne({ where: { storeId, productId } });

    if (existing) {
      const currentSerials = JSON.parse(existing.serialNumbers);
      const updatedSerials = [...currentSerials, ...serialNumbers];
      await existing.update({
        quantity: existing.quantity + quantity,
        serialNumbers: JSON.stringify(updatedSerials)
      });
      const plain = existing.toJSON();
      plain.serialNumbers = updatedSerials;
      res.json(plain);
    } else {
      const newItem = await StoreInventoryItem.create({
        storeId,
        productId,
        productName,
        quantity,
        serialNumbers: JSON.stringify(serialNumbers)
      });
      const plain = newItem.toJSON();
      plain.serialNumbers = JSON.parse(plain.serialNumbers);
      res.json(plain);
    }
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/store-inventory-items/sell', async (req, res) => {
  try {
    const { storeId, productId, quantity, serialNumbersToDeduct } = req.body;
    const existing = await StoreInventoryItem.findOne({ where: { storeId, productId } });

    if (!existing || existing.quantity < quantity) {
      return res.status(400).json({ error: 'Stok toko tidak mencukupi untuk melakukan penjualan.' });
    }

    const currentSerials = JSON.parse(existing.serialNumbers);
    const updatedSerials = currentSerials.filter(sn => !serialNumbersToDeduct.includes(sn));

    await existing.update({
      quantity: existing.quantity - quantity,
      serialNumbers: JSON.stringify(updatedSerials)
    });

    const plain = existing.toJSON();
    plain.serialNumbers = updatedSerials;
    res.json(plain);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 9. VENDOR INVOICES (Hutang Dagang Supplier)
app.get('/api/vendor-invoices', async (req, res) => {
  try {
    const invoices = await VendorInvoice.findAll();
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/vendor-invoices', async (req, res) => {
  try {
    const invoice = await VendorInvoice.create(req.body);
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/vendor-invoices/:id', async (req, res) => {
  try {
    await VendorInvoice.update(req.body, { where: { id: req.params.id } });
    const updated = await VendorInvoice.findByPk(req.params.id);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 10. RETAIL INVOICES (Piutang Dagang Penjualan POS)
app.get('/api/retail-invoices', async (req, res) => {
  try {
    const invoices = await RetailInvoice.findAll();
    res.json(invoices);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/retail-invoices', async (req, res) => {
  try {
    const invoice = await RetailInvoice.create(req.body);
    res.json(invoice);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/retail-invoices/:id', async (req, res) => {
  try {
    await RetailInvoice.update(req.body, { where: { id: req.params.id } });
    const updated = await RetailInvoice.findByPk(req.params.id);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 11. DAILY SETTLEMENTS (Setoran Tutup Buku Kasir Ritel)
app.get('/api/daily-settlements', async (req, res) => {
  try {
    const settlements = await DailySettlement.findAll();
    res.json(settlements);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/daily-settlements', async (req, res) => {
  try {
    const setObj = await DailySettlement.create(req.body);
    res.json(setObj);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/daily-settlements/:id', async (req, res) => {
  try {
    await DailySettlement.update(req.body, { where: { id: req.params.id } });
    const updated = await DailySettlement.findByPk(req.params.id);
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 12. AUDIT LOGS (Log Aktivitas Seluruh Divisi)
app.get('/api/activity-logs', async (req, res) => {
  try {
    const logs = await ActivityLog.findAll({ order: [['id', 'DESC']] });
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.post('/api/activity-logs', async (req, res) => {
  try {
    const log = await ActivityLog.create(req.body);
    res.json(log);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Mulai jalankan server Express
startServer();
