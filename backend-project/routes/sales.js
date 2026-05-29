const express = require('express');
const { getConnection } = require('../db');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

router.post('/', async (req, res) => {
  try {
    const { invoiceNumber, customer_id, product_id, salesDate, paymentMethod, totalAmountPaid } = req.body;
    const db = getConnection();
    await db.execute(
      'INSERT INTO sales (invoiceNumber, customer_id, product_id, salesDate, paymentMethod, totalAmountPaid) VALUES (?, ?, ?, ?, ?, ?)',
      [invoiceNumber, customer_id, product_id, salesDate, paymentMethod, totalAmountPaid]
    );
    await db.execute('UPDATE products SET quantitySold = quantitySold + 1 WHERE id = ?', [product_id]);
    res.status(201).json({ message: 'Sale created successfully.' });
  } catch (error) {
    console.error('Create sale error:', error);
    res.status(500).json({ message: 'Unable to create sale.' });
  }
});

router.get('/', async (req, res) => {
  try {
    const db = getConnection();
    const { search = '', page = 1, limit = 10 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    const term = `%${search}%`;

    const [data] = await db.execute(
      `SELECT SQL_CALC_FOUND_ROWS s.*, c.customerNumber, c.firstName, c.lastName, p.productCode, p.productName
       FROM sales s
       JOIN customers c ON s.customer_id = c.id
       JOIN products p ON s.product_id = p.id
       WHERE s.invoiceNumber LIKE ? OR c.firstName LIKE ? OR c.lastName LIKE ? OR p.productName LIKE ? OR s.paymentMethod LIKE ?
       ORDER BY s.created_at DESC
       LIMIT ?, ?`,
      [term, term, term, term, term, offset, Number(limit)]
    );
    const [[countRow]] = await db.execute('SELECT FOUND_ROWS() as total');
    const sales = data.map((item) => ({
      ...item,
      customerName: `${item.firstName} ${item.lastName}`,
    }));
    res.json({ data: sales, total: countRow.total, page: Number(page), limit: Number(limit) });
  } catch (error) {
    console.error('Get sales error:', error);
    res.status(500).json({ message: 'Unable to fetch sales.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { invoiceNumber, customer_id, product_id, salesDate, paymentMethod, totalAmountPaid } = req.body;
    const db = getConnection();
    const [existingRows] = await db.execute('SELECT product_id FROM sales WHERE id = ?', [id]);
    if (existingRows.length === 0) {
      return res.status(404).json({ message: 'Sale not found.' });
    }
    const oldProductId = existingRows[0].product_id;
    if (oldProductId !== Number(product_id)) {
      await db.execute('UPDATE products SET quantitySold = quantitySold - 1 WHERE id = ?', [oldProductId]);
      await db.execute('UPDATE products SET quantitySold = quantitySold + 1 WHERE id = ?', [product_id]);
    }
    await db.execute(
      'UPDATE sales SET invoiceNumber = ?, customer_id = ?, product_id = ?, salesDate = ?, paymentMethod = ?, totalAmountPaid = ? WHERE id = ?',
      [invoiceNumber, customer_id, product_id, salesDate, paymentMethod, totalAmountPaid, id]
    );
    res.json({ message: 'Sale updated successfully.' });
  } catch (error) {
    console.error('Update sale error:', error);
    res.status(500).json({ message: 'Unable to update sale.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = getConnection();
    const [existingRows] = await db.execute('SELECT product_id FROM sales WHERE id = ?', [id]);
    if (existingRows.length === 0) {
      return res.status(404).json({ message: 'Sale not found.' });
    }
    const productId = existingRows[0].product_id;
    await db.execute('DELETE FROM sales WHERE id = ?', [id]);
    await db.execute('UPDATE products SET quantitySold = GREATEST(quantitySold - 1, 0) WHERE id = ?', [productId]);
    res.json({ message: 'Sale deleted successfully.' });
  } catch (error) {
    console.error('Delete sale error:', error);
    res.status(500).json({ message: 'Unable to delete sale.' });
  }
});

module.exports = router;
