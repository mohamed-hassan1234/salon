const express = require('express');
const router = express.Router();
const upload = require('../middleware/upload');
const { uploadImage } = require('../controllers/uploadController');
const { protect, requireRole } = require('../middleware/auth');

// POST /api/upload — [admin] upload a single image, returns its served URL
router.post('/', protect, requireRole('admin'), (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) return res.status(400).json({ success: false, message: err.message });
    next();
  });
}, uploadImage);

module.exports = router;
