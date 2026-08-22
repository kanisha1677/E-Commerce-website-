const express = require('express');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { initDB, query } = require('./config/db');
const { seedDatabase } = require('./data/seedData');

const authRoutes = require('./routes/authRoutes');
const productRoutes = require('./routes/productRoutes');
const orderRoutes = require('./routes/orderRoutes');
const couponRoutes = require('./routes/couponRoutes');

const app = express();
const PORT = process.env.PORT || 3000;

// Middlewares
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static frontend files
app.use(express.static(path.join(__dirname, 'public')));

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/products', productRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/coupons', couponRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'online',
    platform: 'Nexus E-Commerce Platform',
    timestamp: new Date().toISOString()
  });
});

// Fallback for SPA routing to index.html
app.get('*', (req, res) => {
  if (req.path.startsWith('/api')) {
    return res.status(404).json({ success: false, message: 'API route not found' });
  }
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Server error:', err);
  res.status(500).json({
    success: false,
    message: 'Internal server error occurred',
    error: process.env.NODE_ENV === 'development' ? err.message : undefined
  });
});

// Initialize database, seed if necessary, and launch server
async function startServer() {
  try {
    await initDB();

    // Check if products exist; if not, auto-seed
    const countRow = await query.get('SELECT COUNT(*) as total FROM products');
    if (!countRow || countRow.total === 0) {
      console.log('Database is empty. Populating with initial catalog and demo data...');
      await seedDatabase();
    } else {
      console.log(`Database already populated with ${countRow.total} products.`);
    }

    app.listen(PORT, () => {
      console.log(`=======================================================`);
      console.log(`🚀 Nexus E-Commerce Platform Server running!`);
      console.log(`📡 URL: http://localhost:${PORT}`);
      console.log(`🛒 Storefront & REST APIs ready.`);
      console.log(`=======================================================`);
    });
  } catch (err) {
    console.error('Failed to initialize server:', err);
    process.exit(1);
  }
}

startServer();
