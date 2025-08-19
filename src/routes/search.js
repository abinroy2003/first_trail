const express = require('express');
const router = express.Router();
const pool = require('../db'); // MySQL connection

// POST /api/search-stock
router.post('/search-stock', async (req, res) => {
  const { itemCode, invoiceNo, poNo, supplier, batchNo } = req.body;

  let sql = `
    SELECT p.*, 
           s.itemCode, 
           s.invoiceNo, 
           s.poNo, 
           s.supplier, 
           s.batchNo
    FROM purchases p
    JOIN stocks s ON p.stock_id = s.id
    WHERE 1=1
  `;
  const params = [];

  if (itemCode) { sql += " AND s.itemCode LIKE ?"; params.push(`%${itemCode}%`); }
  if (invoiceNo) { sql += " AND s.invoiceNo LIKE ?"; params.push(`%${invoiceNo}%`); }
  if (poNo) { sql += " AND s.poNo LIKE ?"; params.push(`%${poNo}%`); }
  if (supplier) { sql += " AND s.supplier LIKE ?"; params.push(`%${supplier}%`); }
  if (batchNo) { sql += " AND s.batchNo LIKE ?"; params.push(`%${batchNo}%`); }

  try {
    const [rows] = await pool.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error('❌ MySQL query error:', err);
    res.status(500).json({ success: false, error: 'Database query failed' });
  }
});
router.get('/all', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM stocks');
    res.json(rows);
  } catch (err) {
    console.error('❌ Error fetching stocks:', err);
    res.status(500).json({ error: 'Database query failed' });
  }
});

module.exports = router;
