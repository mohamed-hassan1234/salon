const express = require('express');
const router = express.Router();
const { getAllCategories, createCategory } = require('../controllers/categoryController');
const { protect, requireRole } = require('../middleware/auth');

// GET /api/categories  — fetch all categories (public)
router.get('/', getAllCategories);

// POST /api/categories — [admin] create a new category
router.post('/', protect, requireRole('admin'), createCategory);

module.exports = router;
