const express = require('express');
const router = express.Router();
const { getAllLocations, createLocation } = require('../controllers/locationController');
const { protect, requireRole } = require('../middleware/auth');

// GET /api/locations  — fetch all locations (public)
router.get('/', getAllLocations);

// POST /api/locations — [admin] create a new location
router.post('/', protect, requireRole('admin'), createLocation);

module.exports = router;
