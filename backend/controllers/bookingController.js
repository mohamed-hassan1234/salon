const ServiceProduct = require('../models/ServiceProduct');
const Booking = require('../models/Booking');
const {
  findConflictingBooking,
  getAvailableSlots,
  getDurationMinutes,
} = require('../utils/bookingAvailability');
const {
  sendBookingCancelledEmails,
  sendBookingConfirmedEmails,
  sendBookingCreatedEmails,
} = require('../services/bookingEmailService');

// Loose but sane check — digits, spaces, +, -, parentheses, 7-20 chars.
const PHONE_REGEX = /^[0-9+\-\s()]{7,20}$/;

/**
 * Create a new booking reservation. Requires login (so it's tied to an account for
 * history), but the name/phone on the booking are whatever the customer types at
 * confirm time — they may be booking on behalf of someone else, so they aren't
 * forced to match the account's own profile.
 * @route POST /api/bookings
 */
exports.createBooking = async (req, res) => {
  try {
    const { serviceProductId, customerDetails, bookingDate, location } = req.body;

    const fullName = customerDetails?.fullName?.trim();
    const phoneNumber = customerDetails?.phoneNumber?.trim();
    if (!fullName) {
      return res.status(400).json({ success: false, message: 'Full name is required.' });
    }
    if (!phoneNumber) {
      return res.status(400).json({ success: false, message: 'Phone number is required.' });
    }
    if (!PHONE_REGEX.test(phoneNumber)) {
      return res.status(400).json({ success: false, message: 'Enter a valid phone number.' });
    }

    // Validate if service exists
    const service = await ServiceProduct.findById(serviceProductId);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service/Product not found' });
    }

    // Determine final price (apply discount if active)
    let finalPrice = service.originalPrice;
    if (service.isDiscountActive) {
      finalPrice = service.discountPrice;
    }

    // Check if the requested date is valid (can be extended to check for conflicting slots)
    const requestedDate = new Date(bookingDate);
    if (Number.isNaN(requestedDate.getTime())) {
      return res.status(400).json({ success: false, message: 'Enter a valid booking date and time.' });
    }
    if (requestedDate < new Date()) {
      return res.status(400).json({ success: false, message: 'Booking date must be in the future.' });
    }

    const durationMinutes = getDurationMinutes(service);
    const conflictingBooking = await findConflictingBooking({
      bookingDate: requestedDate,
      durationMinutes,
    });

    if (conflictingBooking) {
      const availableSlots = await getAvailableSlots({
        bookingDate: requestedDate,
        durationMinutes,
      });

      return res.status(409).json({
        success: false,
        message: 'That time is already booked. Please choose one of the available times.',
        availableSlots,
      });
    }

    const booking = await Booking.create({
      serviceProduct: serviceProductId,
      user: req.user._id,
      customerDetails: {
        fullName,
        phoneNumber,
        email: customerDetails?.email || req.user.email,
        specialRequests: customerDetails?.specialRequests,
      },
      bookingDate: requestedDate,
      originalPrice: service.originalPrice,
      totalPrice: finalPrice,
      location: location || service.location, // Default to service's configured location
    });

    const populated = await booking.populate('serviceProduct', 'title somaliName category');
    sendBookingCreatedEmails(populated).catch((emailError) => {
      console.error('Failed to send booking request emails:', emailError.message);
    });

    res.status(201).json({
      success: true,
      message: 'Booking created successfully',
      data: populated,
    });
  } catch (error) {
    console.error('Error creating booking:', error);
    res.status(400).json({
      success: false,
      message: 'Failed to create booking',
      error: error.message,
    });
  }
};

/**
 * Get the logged-in customer's own bookings, most recent first.
 * @route GET /api/bookings/mine
 */
exports.getMyBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate('serviceProduct', 'title somaliName images category')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error while fetching your bookings', error: error.message });
  }
};

/**
 * [Admin] Get every booking, most recent first, with the linked service populated.
 * @route GET /api/bookings
 */
exports.getAllBookings = async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate('serviceProduct', 'title somaliName')
      .sort({ createdAt: -1 });

    res.status(200).json({ success: true, count: bookings.length, data: bookings });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error while fetching bookings', error: error.message });
  }
};

/**
 * [Admin] Update a booking's status (Pending → Confirmed/Cancelled, Confirmed → Completed, etc).
 * @route PATCH /api/bookings/:id/status
 */
exports.updateBookingStatus = async (req, res) => {
  try {
    const { status, reason } = req.body;
    const allowed = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
    if (!allowed.includes(status)) {
      return res.status(400).json({ success: false, message: `Status must be one of: ${allowed.join(', ')}` });
    }

    const existingBooking = await Booking.findById(req.params.id)
      .populate('serviceProduct', 'title somaliName durationMinutes');

    if (!existingBooking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }

    const previousStatus = existingBooking.status;
    const update = { status };

    if (status === 'Confirmed') {
      const conflictingBooking = await findConflictingBooking({
        bookingDate: existingBooking.bookingDate,
        durationMinutes: getDurationMinutes(existingBooking),
        excludeBookingId: existingBooking._id,
      });

      if (conflictingBooking) {
        const availableSlots = await getAvailableSlots({
          bookingDate: existingBooking.bookingDate,
          durationMinutes: getDurationMinutes(existingBooking),
          excludeBookingId: existingBooking._id,
        });

        return res.status(409).json({
          success: false,
          message: 'This booking cannot be confirmed because the time is already taken.',
          availableSlots,
        });
      }

      update.cancellationReason = undefined;
    }

    if (status === 'Cancelled') {
      update.cancellationReason = reason || 'That time is no longer available because another customer was confirmed first.';
    }

    if (status !== 'Confirmed') {
      update['emailNotifications.reminderSent'] = false;
      update['emailNotifications.reminderSentAt'] = undefined;
    }

    const booking = await Booking.findByIdAndUpdate(req.params.id, update, { new: true, runValidators: false })
      .populate('serviceProduct', 'title somaliName durationMinutes');

    if (previousStatus !== status) {
      if (status === 'Confirmed') {
        sendBookingConfirmedEmails(booking)
          .then(() => Booking.updateOne(
            { _id: booking._id },
            {
              $set: {
                'emailNotifications.confirmationSent': true,
                'emailNotifications.confirmationSentAt': new Date(),
              },
            },
            { runValidators: false }
          ))
          .catch((emailError) => {
            console.error('Failed to send booking confirmation emails:', emailError.message);
          });
      }

      if (status === 'Cancelled') {
        const availableSlots = await getAvailableSlots({
          bookingDate: booking.bookingDate,
          durationMinutes: getDurationMinutes(booking),
          excludeBookingId: booking._id,
          excludedSlotStarts: [booking.bookingDate],
        });

        sendBookingCancelledEmails(booking, availableSlots, booking.cancellationReason)
          .then(() => Booking.updateOne(
            { _id: booking._id },
            {
              $set: {
                'emailNotifications.cancellationSent': true,
                'emailNotifications.cancellationSentAt': new Date(),
              },
            },
            { runValidators: false }
          ))
          .catch((emailError) => {
            console.error('Failed to send booking cancellation emails:', emailError.message);
          });
      }
    }

    res.status(200).json({ success: true, message: `Booking marked as ${status}`, data: booking });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to update booking', error: error.message });
  }
};

/**
 * [Admin] Delete a booking.
 * @route DELETE /api/bookings/:id
 */
exports.deleteBooking = async (req, res) => {
  try {
    const booking = await Booking.findByIdAndDelete(req.params.id);
    if (!booking) {
      return res.status(404).json({ success: false, message: 'Booking not found' });
    }
    res.status(200).json({ success: true, message: 'Booking removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};
