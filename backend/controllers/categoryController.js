const Category = require('../models/Category');

/**
 * Get every category. Public — used to populate customer + admin dropdowns.
 * @route GET /api/categories
 */
exports.getAllCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    res.status(200).json({ success: true, count: categories.length, data: categories });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error while fetching categories', error: error.message });
  }
};

/**
 * [Admin] Create a new category.
 * @route POST /api/categories
 */
exports.createCategory = async (req, res) => {
  try {
    const { name, group } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Category name is required.' });
    }

    const existing = await Category.findOne({ name: name.trim() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'A category with this name already exists.' });
    }

    const category = await Category.create({ name: name.trim(), group });
    res.status(201).json({ success: true, message: 'Category created successfully', data: category });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to create category', error: error.message });
  }
};
