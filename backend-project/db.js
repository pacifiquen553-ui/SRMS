const mysql = require('mysql2/promise');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');

dotenv.config();

const { DB_HOST, DB_PORT, DB_USER, DB_PASSWORD } = process.env;
let db = null;

async function createDatabaseConnection() {
  const connection = await mysql.createConnection({
    host: DB_HOST || 'localhost',
    port: DB_PORT ? Number(DB_PORT) : 3306,
    user: DB_USER || 'root',
    password: DB_PASSWORD || '',
    multipleStatements: true,
  });
  return connection;
}

async function initDatabase() {
  const rootConn = await createDatabaseConnection();
  await rootConn.query('CREATE DATABASE IF NOT EXISTS SRMS CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;');
  await rootConn.end();

  db = await mysql.createPool({
    host: DB_HOST || 'localhost',
    port: DB_PORT ? Number(DB_PORT) : 3306,
    user: DB_USER || 'root',
    password: DB_PASSWORD || '',
    database: 'SRMS',
    waitForConnections: true,
    connectionLimit: 10,
  });

  await createTables();
  await createAdminUser();
  await seedSampleData();
}

async function createTables() {
  await db.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id INT AUTO_INCREMENT PRIMARY KEY,
      email VARCHAR(255) NOT NULL UNIQUE,
      password VARCHAR(255) NOT NULL,
      role VARCHAR(50) NOT NULL DEFAULT 'admin',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS customers (
      id INT AUTO_INCREMENT PRIMARY KEY,
      customerNumber VARCHAR(100) NOT NULL UNIQUE,
      firstName VARCHAR(100) NOT NULL,
      lastName VARCHAR(100) NOT NULL,
      telephone VARCHAR(50),
      address VARCHAR(255),
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS products (
      id INT AUTO_INCREMENT PRIMARY KEY,
      productCode VARCHAR(100) NOT NULL UNIQUE,
      productName VARCHAR(255) NOT NULL,
      quantitySold INT NOT NULL DEFAULT 0,
      unitPrice DECIMAL(12,2) NOT NULL DEFAULT 0.00,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    );
  `);

  await db.execute(`
    CREATE TABLE IF NOT EXISTS sales (
      id INT AUTO_INCREMENT PRIMARY KEY,
      invoiceNumber VARCHAR(100) NOT NULL UNIQUE,
      customer_id INT NOT NULL,
      product_id INT NOT NULL,
      salesDate DATE NOT NULL,
      paymentMethod VARCHAR(100) NOT NULL,
      totalAmountPaid DECIMAL(12,2) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      CONSTRAINT fk_sales_customer FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE RESTRICT ON UPDATE CASCADE,
      CONSTRAINT fk_sales_product FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE RESTRICT ON UPDATE CASCADE
    );
  `);
}

async function createAdminUser() {
  const [rows] = await db.execute('SELECT id FROM users WHERE email = ?', ['secureadmin@gmail.com']);
  if (rows.length === 0) {
    const hashedPassword = await bcrypt.hash('admin@20066', 10);
    await db.execute('INSERT INTO users (email, password, role) VALUES (?, ?, ?)', [
      'secureadmin@gmail.com',
      hashedPassword,
      'admin',
    ]);
    console.log('Default admin account created.');
  }
}

async function seedSampleData() {
  const [customers] = await db.execute('SELECT id FROM customers LIMIT 1');
  if (customers.length === 0) {
    await db.execute(`INSERT INTO customers (customerNumber, firstName, lastName, telephone, address)
      VALUES
      ('CUST001', 'Amina', 'Njoroge', '+254700123456', 'Nairobi, Kenya'),
      ('CUST002', 'Brian', 'Kimani', '+254711987654', 'Mombasa, Kenya'),
      ('CUST003', 'Carol', 'Mwangi', '+254722345678', 'Kisumu, Kenya');
    `);
  }

  const [products] = await db.execute('SELECT id FROM products LIMIT 1');
  if (products.length === 0) {
    await db.execute(`INSERT INTO products (productCode, productName, quantitySold, unitPrice)
      VALUES
      ('PRD001', 'Executive Desk Chair', 0, 8950.00),
      ('PRD002', 'Wireless Barcode Scanner', 0, 6400.00),
      ('PRD003', 'Receipt Printer', 0, 7200.00);
    `);
  }

  const [sales] = await db.execute('SELECT id FROM sales LIMIT 1');
  if (sales.length === 0) {
    const [customerRows] = await db.execute('SELECT id FROM customers ORDER BY id LIMIT 1');
    const [productRows] = await db.execute('SELECT id FROM products ORDER BY id LIMIT 1');
    if (customerRows.length && productRows.length) {
      const customerId = customerRows[0].id;
      const productId = productRows[0].id;
      await db.execute(`INSERT INTO sales (invoiceNumber, customer_id, product_id, salesDate, paymentMethod, totalAmountPaid)
        VALUES ('INV001', ?, ?, CURDATE(), 'Cash', 8950.00);
      `, [customerId, productId]);
      await db.execute('UPDATE products SET quantitySold = quantitySold + 1 WHERE id = ?', [productId]);
    }
  }
}

function getConnection() {
  if (!db) {
    throw new Error('Database connection not initialized.');
  }
  return db;
}

module.exports = {
  initDatabase,
  getConnection,
};
