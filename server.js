const express = require('express');
const { pool, createDatabaseAndTables } = require('./database');
require('dotenv').config();

const app = express();
app.use(express.json());

app.get('/', (req, res) => {
  res.send('Retail Store API is running');
});

// -------------------- Products CRUD --------------------
app.post('/products', async (req, res) => {
  try {
    const { productName, price, stockQuantity, supplierId } = req.body;
    const [result] = await pool.query(
      'INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?)',
      [productName, price, stockQuantity, supplierId]
    );
    res.status(201).json({ message: 'Product created', productId: result.insertId });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/products', async (req, res) => {
  try {
    const [products] = await pool.query('SELECT * FROM Products');
    res.json(products);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/products/:id', async (req, res) => {
  try {
    const [products] = await pool.query('SELECT * FROM Products WHERE ProductID = ?', [req.params.id]);
    if (products.length === 0) return res.status(404).json({ message: 'Product not found' });
    res.json(products[0]);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/products/:id', async (req, res) => {
  try {
    const { productName, price, stockQuantity, supplierId } = req.body;
    const [result] = await pool.query(
      'UPDATE Products SET ProductName = ?, Price = ?, StockQuantity = ?, SupplierID = ? WHERE ProductID = ?',
      [productName, price, stockQuantity, supplierId, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product updated' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete('/products/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM Products WHERE ProductID = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Product not found' });
    res.json({ message: 'Product deleted' });
  } catch (error) {
    res.status(400).json({ error: 'Delete related sales first. ' + error.message });
  }
});

// -------------------- Suppliers CRUD --------------------
app.post('/suppliers', async (req, res) => {
  try {
    const { supplierName, contactNumber } = req.body;
    const [result] = await pool.query(
      'INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)',
      [supplierName, contactNumber]
    );
    res.status(201).json({ message: 'Supplier created', supplierId: result.insertId });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/suppliers', async (req, res) => {
  try {
    const [suppliers] = await pool.query('SELECT * FROM Suppliers');
    res.json(suppliers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/suppliers/:id', async (req, res) => {
  try {
    const { supplierName, contactNumber } = req.body;
    const [result] = await pool.query(
      'UPDATE Suppliers SET SupplierName = ?, ContactNumber = ? WHERE SupplierID = ?',
      [supplierName, contactNumber, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Supplier not found' });
    res.json({ message: 'Supplier updated' });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.delete('/suppliers/:id', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM Suppliers WHERE SupplierID = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Supplier not found' });
    res.json({ message: 'Supplier deleted' });
  } catch (error) {
    res.status(400).json({ error: 'Supplier has products, so it cannot be deleted. ' + error.message });
  }
});

// -------------------- Sales --------------------
app.post('/sales', async (req, res) => {
  try {
    const { productId, quantitySold, saleDate } = req.body;
    const [result] = await pool.query(
      'INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, ?, ?)',
      [productId, quantitySold, saleDate]
    );
    res.status(201).json({ message: 'Sale recorded', saleId: result.insertId });
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

app.get('/sales', async (req, res) => {
  try {
    const [sales] = await pool.query('SELECT * FROM Sales');
    res.json(sales);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/sales/product/:productId', async (req, res) => {
  try {
    const [sales] = await pool.query('SELECT * FROM Sales WHERE ProductID = ?', [req.params.productId]);
    res.json(sales);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// -------------------- Database modifications --------------------
app.post('/admin/add-category', async (req, res) => {
  try {
    await pool.query('ALTER TABLE Products ADD COLUMN Category VARCHAR(100)');
    res.json({ message: 'Category column added' });
  } catch (error) { res.status(400).json({ error: error.message }); }
});

app.delete('/admin/remove-category', async (req, res) => {
  try {
    await pool.query('ALTER TABLE Products DROP COLUMN Category');
    res.json({ message: 'Category column removed' });
  } catch (error) { res.status(400).json({ error: error.message }); }
});

app.put('/admin/contact-number-length', async (req, res) => {
  try {
    await pool.query('ALTER TABLE Suppliers MODIFY ContactNumber VARCHAR(15) NOT NULL');
    res.json({ message: 'ContactNumber changed to VARCHAR(15)' });
  } catch (error) { res.status(400).json({ error: error.message }); }
});

app.put('/admin/product-name-not-null', async (req, res) => {
  try {
    await pool.query('ALTER TABLE Products MODIFY ProductName VARCHAR(100) NOT NULL');
    res.json({ message: 'ProductName is now NOT NULL' });
  } catch (error) { res.status(400).json({ error: error.message }); }
});

// Adds the exact data requested in the assignment. It can be called once.
app.post('/seed', async (req, res) => {
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [supplier] = await connection.query(
      'INSERT INTO Suppliers (SupplierName, ContactNumber) VALUES (?, ?)',
      ['FreshFoods', '01001234567']
    );
    const supplierId = supplier.insertId;
    const [products] = await connection.query(
      'INSERT INTO Products (ProductName, Price, StockQuantity, SupplierID) VALUES (?, ?, ?, ?), (?, ?, ?, ?), (?, ?, ?, ?)',
      ['Milk', 15.00, 50, supplierId, 'Bread', 10.00, 30, supplierId, 'Eggs', 20.00, 40, supplierId]
    );
    const milkId = products.insertId;
    await connection.query(
      'INSERT INTO Sales (ProductID, QuantitySold, SaleDate) VALUES (?, ?, ?)',
      [milkId, 2, '2025-05-20']
    );
    await connection.commit();
    res.status(201).json({ message: 'Assignment data inserted' });
  } catch (error) {
    await connection.rollback();
    res.status(400).json({ error: error.message });
  } finally {
    connection.release();
  }
});

app.put('/assignment/bread-price', async (req, res) => {
  try {
    const [result] = await pool.query('UPDATE Products SET Price = 25.00 WHERE ProductName = ?', ['Bread']);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Bread not found' });
    res.json({ message: 'Bread price updated to 25.00' });
  } catch (error) { res.status(500).json({ error: error.message }); }
});

app.delete('/assignment/eggs', async (req, res) => {
  try {
    const [result] = await pool.query('DELETE FROM Products WHERE ProductName = ?', ['Eggs']);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Eggs not found' });
    res.json({ message: 'Eggs deleted' });
  } catch (error) { res.status(400).json({ error: error.message }); }
});

// -------------------- Reports --------------------
app.get('/reports/total-sold', async (req, res) => {
  const [rows] = await pool.query(`
    SELECT p.ProductName, COALESCE(SUM(s.QuantitySold), 0) AS TotalQuantitySold
    FROM Products p LEFT JOIN Sales s ON p.ProductID = s.ProductID
    GROUP BY p.ProductID, p.ProductName
  `);
  res.json(rows);
});

app.get('/reports/highest-stock', async (req, res) => {
  const [rows] = await pool.query('SELECT * FROM Products ORDER BY StockQuantity DESC LIMIT 1');
  res.json(rows);
});

app.get('/reports/suppliers-starting-f', async (req, res) => {
  const [rows] = await pool.query("SELECT * FROM Suppliers WHERE SupplierName LIKE 'F%'");
  res.json(rows);
});

app.get('/reports/never-sold', async (req, res) => {
  const [rows] = await pool.query(`
    SELECT p.* FROM Products p
    LEFT JOIN Sales s ON p.ProductID = s.ProductID
    WHERE s.SaleID IS NULL
  `);
  res.json(rows);
});

app.get('/reports/all-sales', async (req, res) => {
  const [rows] = await pool.query(`
    SELECT p.ProductName, s.QuantitySold, s.SaleDate
    FROM Sales s JOIN Products p ON s.ProductID = p.ProductID
  `);
  res.json(rows);
});

createDatabaseAndTables()
  .then(() => app.listen(process.env.PORT || 3000, () => console.log('Server started on port 3000')))
  .catch(error => console.error('Could not start server:', error.message));
