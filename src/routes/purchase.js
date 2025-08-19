const express = require('express');
const router = express.Router();
const db = require('../db');

// Add new purchase
router.post('/add', async (req, res) => {
  try {
    const { stock_id, quantity, purchase_date, subCategory, invoiceDate, manufacturingDate, shippingDate, cartonNo, qrCode } = req.body;

    if (!stock_id || !quantity || !purchase_date) {
      return res.status(400).json({ success: false, message: 'Required fields missing' });
    }

    const sql = `
      INSERT INTO purchases 
      (stock_id, quantity, purchase_date, subCategory, invoiceDate, manufacturingDate, shippingDate, cartonNo, qrCode)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.query(sql, [
      stock_id, quantity, purchase_date, subCategory, invoiceDate, manufacturingDate, shippingDate, cartonNo, qrCode
    ]);

    res.json({ success: true, purchase_id: result.insertId });
  } catch (err) {
    console.error('❌ Purchase insert error:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const sql = `
      SELECT 
        s.itemCode, s.invoiceNo, s.poNo, s.supplier, s.batchNo,
        p.subCategory, p.invoiceDate, p.manufacturingDate, p.shippingDate,
        p.cartonNo, p.qrCode
      FROM stocks s
      LEFT JOIN purchases p ON s.id = p.stock_id
    `;
    const [rows] = await db.query(sql);
    res.json(rows);
  } catch (err) {
    console.error('❌ Error fetching purchases:', err);
    res.status(500).json({ success: false, error: err.message });
  }
});
module.exports = router;
