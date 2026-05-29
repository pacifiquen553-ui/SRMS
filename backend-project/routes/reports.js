const express = require('express');
const { getConnection } = require('../db');
const { requireAuth } = require('../middleware/auth');
const router = express.Router();

router.use(requireAuth);

const reportFilters = {
  daily: 'DATE(salesDate) = CURDATE()',
  weekly: 'YEARWEEK(salesDate, 1) = YEARWEEK(CURDATE(), 1)',
  monthly: 'YEAR(salesDate) = YEAR(CURDATE()) AND MONTH(salesDate) = MONTH(CURDATE())',
  yearly: 'YEAR(salesDate) = YEAR(CURDATE())',
};

async function buildReport(filter) {
  const db = getConnection();
  const [customersCountRows] = await db.execute('SELECT COUNT(*) AS count FROM customers');
  const [productsCountRows] = await db.execute('SELECT COUNT(*) AS count FROM products');

  const [salesSummaryRows] = await db.execute(
    `SELECT COUNT(*) AS salesCount, COALESCE(SUM(totalAmountPaid), 0) AS totalSales FROM sales WHERE ${filter}`
  );

  const [productSummary] = await db.execute(
    `SELECT p.id, p.productCode, p.productName, COUNT(s.id) AS salesCount, COALESCE(SUM(s.totalAmountPaid), 0) AS totalAmount
       FROM products p
       LEFT JOIN sales s ON p.id = s.product_id AND ${filter}
       GROUP BY p.id
       ORDER BY totalAmount DESC`);

  const [customerHistory] = await db.execute(
    `SELECT c.id, c.customerNumber, CONCAT(c.firstName, ' ', c.lastName) AS customerName,
            COUNT(s.id) AS purchaseCount, COALESCE(SUM(s.totalAmountPaid), 0) AS totalAmount
       FROM customers c
       LEFT JOIN sales s ON c.id = s.customer_id AND ${filter}
       GROUP BY c.id
       ORDER BY totalAmount DESC`);

  const [paymentSummary] = await db.execute(
    `SELECT paymentMethod, COUNT(*) AS count, COALESCE(SUM(totalAmountPaid), 0) AS totalAmount
       FROM sales
       WHERE ${filter}
       GROUP BY paymentMethod
       ORDER BY totalAmount DESC`);

  return {
    availableCustomers: customersCountRows[0].count,
    availableProducts: productsCountRows[0].count,
    totalSalesCount: salesSummaryRows[0].salesCount,
    totalSalesAmount: parseFloat(salesSummaryRows[0].totalSales),
    productSalesSummary: productSummary,
    customerPurchaseHistory: customerHistory,
    paymentMethodsSummary: paymentSummary,
  };
}

router.get('/:period', async (req, res) => {
  try {
    const { period } = req.params;
    const filter = reportFilters[period];
    if (!filter) {
      return res.status(400).json({ message: 'Invalid report period.' });
    }
    const report = await buildReport(filter);
    res.json(report);
  } catch (error) {
    console.error('Report generation error:', error);
    res.status(500).json({ message: 'Unable to generate report.' });
  }
});

module.exports = router;
