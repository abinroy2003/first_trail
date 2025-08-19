const express = require('express');
const router = express.Router();
const authenticateToken = require('../middleware/authenticateToken');
const pool = require('../db'); // MySQL connection

// 🔍 Search stocks
router.post('/search-stock', async (req, res) => {
  const { 
    itemCode, invoiceNo, poNo, supplier, batchNo, 
    subCategory, invoiceDate, manufacturingDate, shippingDate, cartonNo, qrCode
  } = req.body;

  let sql = `
    SELECT 
      s.id, s.itemCode, s.invoiceNo, s.poNo, s.supplier, s.batchNo,
      p.subCategory, p.invoiceDate, p.manufacturingDate, p.shippingDate, p.cartonNo, p.qrCode
    FROM stocks s
    LEFT JOIN purchases p ON s.id = p.stock_id
    WHERE 1=1
  `;
  
  const params = [];

  if (itemCode) sql += " AND s.itemCode LIKE ?", params.push(`%${itemCode}%`);
  if (invoiceNo) sql += " AND s.invoiceNo LIKE ?", params.push(`%${invoiceNo}%`);
  if (poNo) sql += " AND s.poNo LIKE ?", params.push(`%${poNo}%`);
  if (supplier) sql += " AND s.supplier LIKE ?", params.push(`%${supplier}%`);
  if (batchNo) sql += " AND s.batchNo LIKE ?", params.push(`%${batchNo}%`);
  if (subCategory) sql += " AND p.subCategory LIKE ?", params.push(`%${subCategory}%`);
  if (invoiceDate) sql += " AND p.invoiceDate = ?", params.push(invoiceDate);
  if (manufacturingDate) sql += " AND p.manufacturingDate = ?", params.push(manufacturingDate);
  if (shippingDate) sql += " AND p.shippingDate = ?", params.push(shippingDate);
  if (cartonNo) sql += " AND p.cartonNo LIKE ?", params.push(`%${cartonNo}%`);
  if (qrCode) sql += " AND p.qrCode LIKE ?", params.push(`%${qrCode}%`);

  try {
    const [rows] = await pool.query(sql, params);
    res.json({ success: true, data: rows });
  } catch (err) {
    console.error('❌ MySQL query error:', err);
    res.status(500).json({ success: false, error: 'Database query failed' });
  }
});

// 📦 Get all stocks
router.get('/all', async (req, res) => {
  try {
    const [rows] = await pool.query(`
      SELECT 
        s.id, s.itemCode, s.invoiceNo, s.poNo, s.supplier, s.batchNo,
        p.subCategory, p.invoiceDate, p.manufacturingDate, p.shippingDate, p.cartonNo, p.qrCode
      FROM stocks s
      LEFT JOIN purchases p ON s.id = p.stock_id
    `);
    res.json(rows);
  } catch (err) {
    console.error('❌ Error fetching stocks:', err);
    res.status(500).json({ error: 'Database query failed' });
  }
});

// 👁 View single stock (merged stocks + purchases)
router.get('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  try {
    const [rows] = await pool.query(`
      SELECT 
        s.id, s.itemCode, s.invoiceNo, s.poNo, s.supplier, s.batchNo,
        p.subCategory, p.invoiceDate, p.manufacturingDate, p.shippingDate, p.cartonNo, p.qrCode
      FROM stocks s
      LEFT JOIN purchases p ON s.id = p.stock_id
      WHERE s.id = ?
    `, [id]);

    if (rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Stock not found' });
    }
    res.json(rows[0]);
  } catch (err) {
    res.status(500).json({ success: false, error: err.message });
  }
});

// ✏ Update stock (both stocks + purchases)
router.put('/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const {
    itemCode, invoiceNo, poNo, supplier, batchNo,
    subCategory, invoiceDate, manufacturingDate, shippingDate, cartonNo, qrCode
  } = req.body;

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    // Update stocks table
    await conn.query(`
      UPDATE stocks
      SET itemCode=?, invoiceNo=?, poNo=?, supplier=?, batchNo=?
      WHERE id=?`,
      [itemCode, invoiceNo, poNo, supplier, batchNo, id]
    );

    // Update purchases table
    await conn.query(`
      UPDATE purchases
      SET subCategory=?, invoiceDate=?, manufacturingDate=?, shippingDate=?, cartonNo=?, qrCode=?
      WHERE stock_id=?`,
      [subCategory, invoiceDate, manufacturingDate, shippingDate, cartonNo, qrCode, id]
    );

    await conn.commit();
    res.json({ success: true, message: 'Stock updated successfully' });
  } catch (err) {
    await conn.rollback();
    res.status(500).json({ success: false, error: err.message });
  } finally {
    conn.release();
  }
});

module.exports = router;
