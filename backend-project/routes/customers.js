const express = require('express');
const { getConnection } = require('../db');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

router.post('/', async (req, res) => {
  try {
    const { customerNumber, firstName, lastName, telephone, address } = req.body;
    const db = getConnection();
    await db.execute(
      'INSERT INTO customers (customerNumber, firstName, lastName, telephone, address) VALUES (?, ?, ?, ?, ?)',
      [customerNumber, firstName, lastName, telephone, address]
    );
    res.status(201).json({ message: 'Customer created successfully.' });
  } catch (error) {
    console.error('Create customer error:', error);
    res.status(500).json({ message: 'Unable to create customer.' });
  }
});

router.get('/', async (req, res) => {
  try {
    const db = getConnection();
    const { search = '', page = 1, limit = 10 } = req.query;
    const offset = (Number(page) - 1) * Number(limit);
    const term = `%${search}%`;
    const [data] = await db.execute(
      `SELECT SQL_CALC_FOUND_ROWS * FROM customers
       WHERE customerNumber LIKE ? OR firstName LIKE ? OR lastName LIKE ? OR telephone LIKE ? OR address LIKE ?
       ORDER BY created_at DESC
       LIMIT ?, ?`,
      [term, term, term, term, term, offset, Number(limit)]
    );
    const [[countRow]] = await db.execute('SELECT FOUND_ROWS() as total');
    res.json({ data, total: countRow.total, page: Number(page), limit: Number(limit) });
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({ message: 'Unable to fetch customers.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { customerNumber, firstName, lastName, telephone, address } = req.body;
    const db = getConnection();
    await db.execute(
      'UPDATE customers SET customerNumber = ?, firstName = ?, lastName = ?, telephone = ?, address = ? WHERE id = ?',
      [customerNumber, firstName, lastName, telephone, address, id]
    );
    res.json({ message: 'Customer updated successfully.' });
  } catch (error) {
    console.error('Update customer error:', error);
    res.status(500).json({ message: 'Unable to update customer.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const db = getConnection();
    await db.execute('DELETE FROM customers WHERE id = ?', [id]);
    res.json({ message: 'Customer deleted successfully.' });
  } catch (error) {
    console.error('Delete customer error:', error);
    res.status(500).json({ message: 'Unable to delete customer.' });
  }
});

module.exports = router;
