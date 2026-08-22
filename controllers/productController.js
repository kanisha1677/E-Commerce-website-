const { query } = require('../config/db');

// Helper to parse JSON fields safely
function formatProduct(p) {
  if (!p) return null;
  return {
    ...p,
    features: p.features_json ? JSON.parse(p.features_json) : [],
    specs: p.specs_json ? JSON.parse(p.specs_json) : {},
    images: p.images_json ? JSON.parse(p.images_json) : [],
    variants: p.variants_json ? JSON.parse(p.variants_json) : null,
    is_bestseller: Boolean(p.is_bestseller),
    is_featured: Boolean(p.is_featured),
    is_deal: Boolean(p.is_deal),
    in_stock: Boolean(p.in_stock && p.stock > 0)
  };
}

// Get all products with faceted filtering, searching, and sorting
exports.getProducts = async (req, res) => {
  try {
    const {
      category,
      search,
      minPrice,
      maxPrice,
      minRating,
      brand,
      dealsOnly,
      bestsellersOnly,
      inStockOnly,
      sort = 'featured',
      page = 1,
      limit = 24
    } = req.query;

    let sql = `
      SELECT p.*, c.name as category_name, c.slug as category_slug
      FROM products p
      LEFT JOIN categories c ON p.category_id = c.id
      WHERE 1=1
    `;
    const params = [];

    // Filter by Category
    if (category && category !== 'all') {
      sql += ` AND (c.slug = ? OR p.category_id = ?)`;
      params.push(category, category);
    }

    // Filter by Search Query
    if (search && search.trim()) {
      const term = `%${search.trim()}%`;
      sql += ` AND (p.title LIKE ? OR p.description LIKE ? OR p.brand LIKE ? OR c.name LIKE ?)`;
      params.push(term, term, term, term);
    }

    // Filter by Price
    if (minPrice !== undefined && minPrice !== '') {
      sql += ` AND p.price >= ?`;
      params.push(Number(minPrice));
    }
    if (maxPrice !== undefined && maxPrice !== '') {
      sql += ` AND p.price <= ?`;
      params.push(Number(maxPrice));
    }

    // Filter by Rating
    if (minRating !== undefined && minRating !== '') {
      sql += ` AND p.rating >= ?`;
      params.push(Number(minRating));
    }

    // Filter by Brand (supports comma-separated list)
    if (brand) {
      const brands = brand.split(',').map(b => b.trim()).filter(Boolean);
      if (brands.length > 0) {
        const placeholders = brands.map(() => '?').join(',');
        sql += ` AND p.brand IN (${placeholders})`;
        params.push(...brands);
      }
    }

    // Filter by Deals / Bestsellers / Stock
    if (dealsOnly === 'true' || dealsOnly === '1') {
      sql += ` AND p.is_deal = 1`;
    }
    if (bestsellersOnly === 'true' || bestsellersOnly === '1') {
      sql += ` AND p.is_bestseller = 1`;
    }
    if (inStockOnly === 'true' || inStockOnly === '1') {
      sql += ` AND p.stock > 0`;
    }

    // Count total matching items before pagination
    const countSql = `SELECT COUNT(*) as total FROM (${sql})`;
    const countRow = await query.get(countSql, params);
    const total = countRow ? countRow.total : 0;

    // Sorting
    switch (sort) {
      case 'price-low':
        sql += ` ORDER BY p.price ASC`;
        break;
      case 'price-high':
        sql += ` ORDER BY p.price DESC`;
        break;
      case 'rating':
        sql += ` ORDER BY p.rating DESC, p.review_count DESC`;
        break;
      case 'discount':
        sql += ` ORDER BY p.discount_percent DESC`;
        break;
      case 'newest':
        sql += ` ORDER BY p.created_at DESC`;
        break;
      case 'featured':
      default:
        sql += ` ORDER BY p.is_featured DESC, p.is_bestseller DESC, p.rating DESC`;
        break;
    }

    // Pagination
    const pageNum = Math.max(1, parseInt(page, 10));
    const limitNum = Math.max(1, Math.min(50, parseInt(limit, 10)));
    const offset = (pageNum - 1) * limitNum;

    sql += ` LIMIT ? OFFSET ?`;
    params.push(limitNum, offset);

    const rows = await query.all(sql, params);
    const products = rows.map(formatProduct);

    res.json({
      success: true,
      total,
      page: pageNum,
      limit: limitNum,
      totalPages: Math.ceil(total / limitNum),
      products
    });
  } catch (err) {
    console.error('Get products error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch products.' });
  }
};

// Get single product by id or slug
exports.getProductById = async (req, res) => {
  try {
    const { id } = req.params;
    let product;

    if (isNaN(id)) {
      product = await query.get(
        `SELECT p.*, c.name as category_name, c.slug as category_slug
         FROM products p
         LEFT JOIN categories c ON p.category_id = c.id
         WHERE p.slug = ?`,
        [id]
      );
    } else {
      product = await query.get(
        `SELECT p.*, c.name as category_name, c.slug as category_slug
         FROM products p
         LEFT JOIN categories c ON p.category_id = c.id
         WHERE p.id = ?`,
        [id]
      );
    }

    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    // Fetch product reviews
    const reviews = await query.all(
      `SELECT * FROM reviews WHERE product_id = ? ORDER BY created_at DESC`,
      [product.id]
    );

    // Calculate rating breakdown distribution
    const ratingBreakdown = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(r => {
      if (ratingBreakdown[r.rating] !== undefined) {
        ratingBreakdown[r.rating]++;
      }
    });

    const totalReviews = reviews.length;
    const ratingPercentages = {};
    for (let r = 1; r <= 5; r++) {
      ratingPercentages[r] = totalReviews > 0 ? Math.round((ratingBreakdown[r] / totalReviews) * 100) : 0;
    }

    // Fetch related products in the same category
    const relatedRows = await query.all(
      `SELECT p.*, c.name as category_name
       FROM products p
       LEFT JOIN categories c ON p.category_id = c.id
       WHERE p.category_id = ? AND p.id != ?
       LIMIT 4`,
      [product.category_id, product.id]
    );

    res.json({
      success: true,
      product: formatProduct(product),
      reviews,
      ratingSummary: {
        averageRating: product.rating,
        totalReviews: product.review_count || reviews.length,
        breakdown: ratingBreakdown,
        percentages: ratingPercentages
      },
      relatedProducts: relatedRows.map(formatProduct)
    });
  } catch (err) {
    console.error('Get product details error:', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve product details.' });
  }
};

// Add review to a product
exports.addReview = async (req, res) => {
  try {
    const { id } = req.params;
    const { rating, title, comment, user_name } = req.body;

    if (!rating || !title || !comment) {
      return res.status(400).json({ success: false, message: 'Rating, title, and comment are required.' });
    }

    const product = await query.get('SELECT id, rating, review_count FROM products WHERE id = ? OR slug = ?', [id, id]);
    if (!product) {
      return res.status(404).json({ success: false, message: 'Product not found.' });
    }

    const reviewerName = req.user ? req.user.name : (user_name || 'Verified Customer');
    const reviewerAvatar = req.user && req.user.avatar
      ? req.user.avatar
      : `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(reviewerName)}`;

    const result = await query.run(
      `INSERT INTO reviews (product_id, user_id, user_name, user_avatar, rating, title, comment, verified_purchase, helpful_count)
       VALUES (?, ?, ?, ?, ?, ?, ?, 1, 0)`,
      [product.id, req.user ? req.user.id : null, reviewerName, reviewerAvatar, Number(rating), title, comment]
    );

    // Update product rating and review count
    const allReviews = await query.all('SELECT rating FROM reviews WHERE product_id = ?', [product.id]);
    const newCount = allReviews.length;
    const newAvg = (allReviews.reduce((sum, r) => sum + r.rating, 0) / newCount).toFixed(1);

    await query.run(
      'UPDATE products SET rating = ?, review_count = ? WHERE id = ?',
      [Number(newAvg), newCount, product.id]
    );

    const newReview = await query.get('SELECT * FROM reviews WHERE id = ?', [result.lastID]);

    res.status(201).json({
      success: true,
      message: 'Thank you for submitting your review!',
      review: newReview,
      updatedRating: Number(newAvg),
      updatedReviewCount: newCount
    });
  } catch (err) {
    console.error('Add review error:', err);
    res.status(500).json({ success: false, message: 'Failed to post review.' });
  }
};

// Get categories
exports.getCategories = async (req, res) => {
  try {
    const categories = await query.all('SELECT * FROM categories ORDER BY id ASC');
    res.json({ success: true, categories });
  } catch (err) {
    console.error('Get categories error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch categories.' });
  }
};

// Get metadata for filter sidebar (available brands, price min/max)
exports.getFilterMeta = async (req, res) => {
  try {
    const brands = await query.all('SELECT DISTINCT brand FROM products ORDER BY brand ASC');
    const priceStats = await query.get('SELECT MIN(price) as minPrice, MAX(price) as maxPrice FROM products');
    
    res.json({
      success: true,
      brands: brands.map(b => b.brand),
      minPrice: Math.floor(priceStats.minPrice || 0),
      maxPrice: Math.ceil(priceStats.maxPrice || 2500)
    });
  } catch (err) {
    console.error('Get filter meta error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch filter metadata.' });
  }
};
