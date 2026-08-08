const express = require('express');
const router = express.Router();
const { createBooking, getMyBookings, getAllBookings, updateBookingStatus, deleteBooking } = require('../controllers/bookingController');
const { protect, requireRole } = require('../middleware/auth');

// POST /api/bookings          — create a new booking reservation (requires login)
router.post('/', protect, createBooking);

// GET /api/bookings/mine      — the logged-in customer's own bookings
router.get('/mine', protect, getMyBookings);

// GET    /api/bookings        — [admin] list every booking
router.get('/', protect, requireRole('admin'), getAllBookings);

// PATCH  /api/bookings/:id/status — [admin] update a booking's status
router.patch('/:id/status', protect, requireRole('admin'), updateBookingStatus);

// DELETE /api/bookings/:id    — [admin] remove a booking
router.delete('/:id', protect, requireRole('admin'), deleteBooking);

module.exports = router;
