import { Sequelize } from 'sequelize';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbHost = process.env.DB_HOST || 'localhost';
const dbUser = process.env.DB_USER || 'root';
const dbPass = process.env.DB_PASS || '';
const dbName = process.env.DB_NAME || 'stockflow';

let sequelize;

// Inisialisasi awal berdasarkan opsi dialek
if (process.env.DB_DIALECT === 'mysql') {
  sequelize = new Sequelize(dbName, dbUser, dbPass, {
    host: dbHost,
    dialect: 'mysql',
    logging: false,
    retry: {
      max: 1 // Jangan menunggu terlalu lama jika MySQL tidak menyala
    }
  });
} else {
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: path.join(__dirname, 'database.sqlite'),
    logging: false
  });
}

export async function testConnection() {
  try {
    await sequelize.authenticate();
    console.log(`Database terhubung sukses menggunakan dialek: ${sequelize.getDialect()}`);
  } catch (error) {
    if (sequelize.getDialect() === 'mysql') {
      console.warn('⚠️ Koneksi ke MySQL gagal! Mencoba mengalihkan otomatis ke SQLite lokal...');
      sequelize = new Sequelize({
        dialect: 'sqlite',
        storage: path.join(__dirname, 'database.sqlite'),
        logging: false
      });
      await sequelize.authenticate();
      console.log('✅ Database dialihkan sukses ke SQLite lokal (database.sqlite).');
    } else {
      throw error;
    }
  }
}

// Helper untuk mengambil instance sequelize yang aktif
export function getSequelize() {
  return sequelize;
}

export default sequelize;
