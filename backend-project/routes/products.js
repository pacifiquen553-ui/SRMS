const express = require('express');
const { getConnection } = require('../db');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

router.post('/', async (req, res) => {
  try {
    const { productCode, productName, quantitySold, unitPrice } = req.body;
    const db = getConnection();
    await db.execute(
      'INSERT INTO products (productCode, productName, quantitySold, unitPrice) VALUES (?, ?, ?, ?)',
      [productCode, productName, Number(quantitySold) || 0, Number(unitPrice) || 0]
    );
    res.status(201).json({ message: 'Product created successfully.' });
  } catch (error) {
    console.error('Create product error:', error);
    res.status(500).json({ message: 'Unable to create product.' });
  }
});

router.get('/', async (req, res) => {
  try {
    const db = getConnection();
    const { search = '', page = 1, limit = 10 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    const term = `%${search}%`;
    const [data] = await db.execute(
      `SELECT SQL_CALC_FOUND_ROWS * FROM products
       WHERE productCode LIKE ? OR productName LIKE ?
       ORDER BY created_at DESC
       LIMIT ?, ?`,
      [term, term, offset, Number(limit)]
    );
    const [[countRow]] = await db.execute('SELECT FOUND_ROWS() as total');
    res.json({ data, total: countRow.total, page: Number(page), limit: Number(limit) });
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ message: 'Unable to fetch products.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { productCode, productName, quantitySold, unitPrice } = req.body;
    const db = getConnection();
    await db.execute(
      'UPDATE products SET productCode = ?, productName = ?, quantitySold = ?, unitPrice = ? WHERE id = ?',
      [productCode, productName, Number(quantitySold) || 0, Number(unitPrice) || 0, id]
    );
    res.json({ message: 'Product updated successfully.' });
  } catch (error) {
    console.error('Update product error:', error);
    res.status(500).json({ message: 'Unable to update product.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = getConnection();
    await db.execute('DELETE FROM products WHERE id = ?', [id]);
    res.json({ message: 'Product deleted successfully.' });
  } catch (error) {
    console.error('Delete product error:', error);
    res.status(500).json({ message: 'Unable to delete product.' });
  }
});

module.exports = router;
