const jwt = require('jsonwebtoken');
const User = require('../models/User');

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '7d' });

/**
 * Register a new customer account. Public signup always creates role: 'customer'.
 * @route POST /api/auth/register
 */
exports.register = async (req, res) => {
  try {
    const { fullName, email, phone, password } = req.body;

    if (!fullName || !email || !phone || !password) {
      return res.status(400).json({ success: false, message: 'fullName, email, phone and password are required.' });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const user = await User.create({ fullName, email, phone, password, role: 'customer' });

    res.status(201).json({
      success: true,
      message: 'Account created successfully. Please log in.',
      data: { user },
    });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to register', error: error.message });
  }
};

/**
 * Login for both admin and customer accounts.
 * @route POST /api/auth/login
 */
exports.login = async (req, res) => {
  try {
    const { identifier, password } = req.body;

    if (!identifier || !password) {
      return res.status(400).json({ success: false, message: 'identifier and password are required.' });
    }

    const user = await User.findOne({
      $or: [{ email: identifier.toLowerCase() }, { username: identifier }],
    });

    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: { token: signToken(user), user },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error during login', error: error.message });
  }
};

/**
 * Return the currently authenticated user.
 * @route GET /api/auth/me
 */
exports.getMe = async (req, res) => {
  res.status(200).json({ success: true, data: req.user });
};
