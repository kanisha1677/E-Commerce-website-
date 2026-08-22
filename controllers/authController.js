const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const { query } = require('../config/db');
const { JWT_SECRET } = require('../middleware/authMiddleware');

function generateToken(user) {
  return jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    JWT_SECRET,
    { expiresIn: '7d' }
  );
}

// User Registration
exports.register = async (req, res) => {
  try {
    const { name, email, password, phone } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: 'Name, email, and password are required.' });
    }

    if (password.length < 6) {
      return res.status(400).json({ success: false, message: 'Password must be at least 6 characters.' });
    }

    const existingUser = await query.get('SELECT id FROM users WHERE LOWER(email) = ?', [email.toLowerCase().trim()]);
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const avatar = `https://api.dicebear.com/7.x/avataaars/svg?seed=${encodeURIComponent(name.trim())}`;

    const result = await query.run(
      `INSERT INTO users (name, email, password_hash, phone, role, avatar)
       VALUES (?, ?, ?, ?, 'customer', ?)`,
      [name.trim(), email.toLowerCase().trim(), hashedPassword, phone || null, avatar]
    );

    const newUser = await query.get('SELECT id, name, email, phone, role, avatar FROM users WHERE id = ?', [result.lastID]);
    const token = generateToken(newUser);

    res.status(201).json({
      success: true,
      message: 'Account created successfully!',
      token,
      user: newUser
    });
  } catch (err) {
    console.error('Registration error:', err);
    res.status(500).json({ success: false, message: 'Server error during registration.' });
  }
};

// User Login
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Please provide both email and password.' });
    }

    const user = await query.get('SELECT * FROM users WHERE LOWER(email) = ?', [email.toLowerCase().trim()]);
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    const safeUser = {
      id: user.id,
      name: user.name,
      email: user.email,
      phone: user.phone,
      role: user.role,
      avatar: user.avatar
    };

    const token = generateToken(safeUser);

    res.json({
      success: true,
      message: 'Welcome back!',
      token,
      user: safeUser
    });
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ success: false, message: 'Server error during login.' });
  }
};

// Get current user profile
exports.getMe = async (req, res) => {
  try {
    const user = await query.get('SELECT id, name, email, phone, role, avatar, created_at FROM users WHERE id = ?', [req.user.id]);
    const addresses = await query.all('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC', [req.user.id]);
    
    res.json({
      success: true,
      user: {
        ...user,
        addresses
      }
    });
  } catch (err) {
    console.error('Get profile error:', err);
    res.status(500).json({ success: false, message: 'Failed to retrieve profile.' });
  }
};

// Update profile
exports.updateProfile = async (req, res) => {
  try {
    const { name, phone, avatar } = req.body;
    await query.run(
      'UPDATE users SET name = COALESCE(?, name), phone = COALESCE(?, phone), avatar = COALESCE(?, avatar) WHERE id = ?',
      [name, phone, avatar, req.user.id]
    );

    const updatedUser = await query.get('SELECT id, name, email, phone, role, avatar FROM users WHERE id = ?', [req.user.id]);
    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: updatedUser
    });
  } catch (err) {
    console.error('Update profile error:', err);
    res.status(500).json({ success: false, message: 'Failed to update profile.' });
  }
};

// Add new address
exports.addAddress = async (req, res) => {
  try {
    const { full_name, street, city, state, postal_code, country, phone, is_default } = req.body;

    if (!full_name || !street || !city || !state || !postal_code || !phone) {
      return res.status(400).json({ success: false, message: 'All address fields are required.' });
    }

    if (is_default) {
      await query.run('UPDATE addresses SET is_default = 0 WHERE user_id = ?', [req.user.id]);
    }

    const result = await query.run(
      `INSERT INTO addresses (user_id, full_name, street, city, state, postal_code, country, phone, is_default)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [req.user.id, full_name, street, city, state, postal_code, country || 'United States', phone, is_default ? 1 : 0]
    );

    const newAddress = await query.get('SELECT * FROM addresses WHERE id = ?', [result.lastID]);
    res.status(201).json({ success: true, message: 'Address saved.', address: newAddress });
  } catch (err) {
    console.error('Add address error:', err);
    res.status(500).json({ success: false, message: 'Failed to save address.' });
  }
};

// Get addresses
exports.getAddresses = async (req, res) => {
  try {
    const addresses = await query.all('SELECT * FROM addresses WHERE user_id = ? ORDER BY is_default DESC, id DESC', [req.user.id]);
    res.json({ success: true, addresses });
  } catch (err) {
    console.error('Get addresses error:', err);
    res.status(500).json({ success: false, message: 'Failed to fetch addresses.' });
  }
};
