const express = require('express');
const router = express.Router();
const {
  getAllServices, getServiceById, getAllServicesAdmin,
  createService, updateService, deleteService,
} = require('../controllers/serviceController');
const { protect, requireRole } = require('../middleware/auth');

// GET /api/services/admin/all — [admin] fetch every service, including unavailable ones
router.get('/admin/all', protect, requireRole('admin'), getAllServicesAdmin);

// GET /api/services          — fetch all (with optional ?category= or ?hasDiscount=true)
router.get('/', getAllServices);

// GET /api/services/:id      — fetch one by ID
router.get('/:id', getServiceById);

// POST /api/services         — [admin] create a new service/rental
router.post('/', protect, requireRole('admin'), createService);

// PUT /api/services/:id      — [admin] update a service/rental (price, discount, availability...)
router.put('/:id', protect, requireRole('admin'), updateService);

// DELETE /api/services/:id   — [admin] delete a service/rental
router.delete('/:id', protect, requireRole('admin'), deleteService);

module.exports = router;
