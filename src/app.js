const express = require('express');
const path = require('path');
require('dotenv').config();
const cors = require('cors');
const jwt = require('jsonwebtoken');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static(path.join(__dirname, 'public')));

// Allow frontend
app.use(cors({
  origin: 'http://127.0.0.1:5501',
  credentials: true
}));

// ✅ JWT Authentication Middleware
function requireLogin(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ success: false, message: "Token missing" });

  jwt.verify(token, process.env.JWT_SECRET || 'jwtsecretkey', (err, user) => {
    if (err) return res.status(403).json({ success: false, message: "Invalid token" });
    req.user = user;
    next();
  });
}

// Routes
const searchRoutes = require('./routes/search');
app.use('/api', requireLogin, searchRoutes);

const purchaseRoutes = require('./routes/purchase');
app.use('/api/purchases', requireLogin, purchaseRoutes);

const stocksRoutes = require('./routes/stocks');
app.use('/stocks', requireLogin, stocksRoutes);

const authRoutes = require('./routes/auth'); // no requireLogin for login
app.use('/auth', authRoutes);

// Serve homepage
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'index.html'));
});

app.listen(PORT, () => console.log(`🚀 Server running at http://localhost:${PORT}`));
