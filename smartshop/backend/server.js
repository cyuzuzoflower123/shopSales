const express = require('express');
const bcrypt = require('bcrypt');
const db = require('./db.js');
const session = require('express-session');
const cors = require('cors');

const app = express();
const port = 3000;

const corsOrigins = new Set([
  'http://localhost:5173',
  'http://127.0.0.1:5173',
]);

app.use(cors({
  origin(origin, callback) {
    if (!origin) return callback(null, true);
    if (corsOrigins.has(origin)) return callback(null, true);
    if (/^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/.test(origin)) return callback(null, true);
    return callback(null, false);
  },
  credentials: true,
}));

app.use(express.json());
app.use(session({
  secret: 'smartshop_secret',
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', secure: false }
}));

// ─── AUTH ────────────────────────────────────────────────────────────────────

app.post('/register', async (req, res) => {
  const { userName, password } = req.body;
  try {
    const hashed = await bcrypt.hash(password, 10);
    await db.execute('INSERT INTO ss_users(userName,password) VALUES(?,?)', [userName, hashed]);
    res.status(201).json({ message: 'User created' });
  } catch (err) {
    res.status(500).json({ error: 'Error creating user' });
  }
});

app.post('/login', async (req, res) => {
  const { userName, password } = req.body;
  try {
    const [rows] = await db.execute('SELECT * FROM ss_users WHERE userName=?', [userName]);
    if (!rows.length) return res.status(401).json({ error: 'Invalid credentials' });
    const match = await bcrypt.compare(password, rows[0].password);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });
    req.session.user = { id: rows[0].userID, userName: rows[0].userName };
    res.json({ message: 'Login successful', user: req.session.user });
  } catch (err) {
    res.status(500).json({ error: 'DB error' });
  }
});

app.get('/session', (req, res) => {
  if (req.session.user) return res.json({ user: req.session.user });
  res.status(401).json({ error: 'Unauthorized' });
});

app.post('/logout', (req, res) => {
  req.session.destroy(() => res.json({ message: 'Logged out' }));
});

// ─── PRODUCTS ────────────────────────────────────────────────────────────────

app.get('/products', async (req, res) => {
  try {
    const [rows] = await db.execute('SELECT * FROM ss_products ORDER BY productID');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

app.post('/products', async (req, res) => {
  const { productName, category, quantity, price } = req.body;
  try {
    await db.execute(
      'INSERT INTO ss_products(productName,category,quantity,price) VALUES(?,?,?,?)',
      [productName, category, quantity, price]
    );
    res.status(201).json({ message: 'Product added' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to add product' });
  }
});

app.put('/products/:id', async (req, res) => {
  const { productName, category, quantity, price } = req.body;
  try {
    await db.execute(
      'UPDATE ss_products SET productName=?,category=?,quantity=?,price=? WHERE productID=?',
      [productName, category, quantity, price, req.params.id]
    );
    res.json({ message: 'Product updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update product' });
  }
});

app.delete('/products/:id', async (req, res) => {
  try {
    await db.execute('DELETE FROM ss_products WHERE productID=?', [req.params.id]);
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// ─── CUSTOMERS ───────────────────────────────────────────────────────────────

app.get('/customers', async (req, res) => {
  const { search } = req.query;
  try {
    let sql = 'SELECT * FROM ss_customers';
    let params = [];
    if (search) {
      sql += ' WHERE fullName LIKE ? OR email LIKE ? OR phoneNumber LIKE ?';
      params = [`%${search}%`, `%${search}%`, `%${search}%`];
    }
    sql += ' ORDER BY customerID';
    const [rows] = await db.execute(sql, params);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch customers' });
  }
});

app.post('/customers', async (req, res) => {
  const { fullName, phoneNumber, email, address } = req.body;
  try {
    await db.execute(
      'INSERT INTO ss_customers(fullName,phoneNumber,email,address) VALUES(?,?,?,?)',
      [fullName, phoneNumber, email, address]
    );
    res.status(201).json({ message: 'Customer registered' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to register customer' });
  }
});

app.put('/customers/:id', async (req, res) => {
  const { fullName, phoneNumber, email, address } = req.body;
  try {
    await db.execute(
      'UPDATE ss_customers SET fullName=?,phoneNumber=?,email=?,address=? WHERE customerID=?',
      [fullName, phoneNumber, email, address, req.params.id]
    );
    res.json({ message: 'Customer updated' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to update customer' });
  }
});

app.delete('/customers/:id', async (req, res) => {
  try {
    await db.execute('DELETE FROM ss_customers WHERE customerID=?', [req.params.id]);
    res.json({ message: 'Customer deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete customer' });
  }
});

// ─── SALES ───────────────────────────────────────────────────────────────────

app.get('/sales', async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT s.*, c.fullName AS customerName, p.productName, p.price AS unitPrice
      FROM ss_sales s
      LEFT JOIN ss_customers c ON c.customerID = s.customerID
      LEFT JOIN ss_products p ON p.productID = s.productID
      ORDER BY s.saleDate DESC
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch sales' });
  }
});

app.post('/sales', async (req, res) => {
  const { customerID, productID, quantity } = req.body;
  try {
    const [prod] = await db.execute('SELECT price, quantity FROM ss_products WHERE productID=?', [productID]);
    if (!prod.length) return res.status(404).json({ error: 'Product not found' });
    if (prod[0].quantity < quantity) return res.status(400).json({ error: 'Insufficient stock' });
    const totalPrice = prod[0].price * quantity;
    await db.execute(
      'INSERT INTO ss_sales(customerID,productID,quantity,unitPrice,totalPrice) VALUES(?,?,?,?,?)',
      [customerID, productID, quantity, prod[0].price, totalPrice]
    );
    await db.execute('UPDATE ss_products SET quantity=quantity-? WHERE productID=?', [quantity, productID]);
    res.status(201).json({ message: 'Sale recorded', totalPrice });
  } catch (err) {
    res.status(500).json({ error: 'Failed to record sale' });
  }
});

// ─── REPORTS ─────────────────────────────────────────────────────────────────

// Daily sales report - filter by specific date
app.get('/reports/daily', async (req, res) => {
  const { date } = req.query;
  try {
    const [rows] = await db.execute(`
      SELECT s.saleID, c.fullName AS customerName, p.productName,
             s.quantity, s.unitPrice, s.totalPrice, s.saleDate
      FROM ss_sales s
      LEFT JOIN ss_customers c ON c.customerID = s.customerID
      LEFT JOIN ss_products p ON p.productID = s.productID
      WHERE DATE(s.saleDate) = ?
      ORDER BY s.saleDate
    `, [date]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate daily report' });
  }
});

// Monthly sales report - filter by start/end date
app.get('/reports/monthly', async (req, res) => {
  const { startDate, endDate } = req.query;
  try {
    const [rows] = await db.execute(`
      SELECT s.saleID, c.fullName AS customerName, p.productName,
             s.quantity, s.unitPrice, s.totalPrice, s.saleDate
      FROM ss_sales s
      LEFT JOIN ss_customers c ON c.customerID = s.customerID
      LEFT JOIN ss_products p ON p.productID = s.productID
      WHERE DATE(s.saleDate) BETWEEN ? AND ?
      ORDER BY s.saleDate
    `, [startDate, endDate]);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate monthly report' });
  }
});

// Product stock report
app.get('/reports/stock', async (req, res) => {
  try {
    const [rows] = await db.execute(`
      SELECT p.productID, p.productName, p.category, p.quantity AS availableStock,
             COALESCE(SUM(s.quantity),0) AS soldStock
      FROM ss_products p
      LEFT JOIN ss_sales s ON s.productID = p.productID
      GROUP BY p.productID
      ORDER BY p.productName
    `);
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to generate stock report' });
  }
});

app.listen(port, () => console.log(`SmartShop server running on port ${port}`));
