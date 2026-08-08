const mongoose = require('mongoose');

const bookingSchema = new mongoose.Schema({
  serviceProduct: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'ServiceProduct',
    required: true,
  },
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
  },
  customerDetails: {
    fullName: {
      type: String,
      required: true,
      trim: true,
    },
    phoneNumber: {
      type: String,
      required: true,
    },
    email: {
      type: String,
      trim: true,
      lowercase: true,
    },
    specialRequests: {
      type: String,
      trim: true,
    }
  },
  bookingDate: {
    type: Date,
    required: true,
    validate: {
      validator: function(value) {
        // Booking date must be in the future
        return value > Date.now();
      },
      message: 'Booking date must be in the future.',
    }
  },
  status: {
    type: String,
    enum: ['Pending', 'Confirmed', 'Completed', 'Cancelled'],
    default: 'Pending',
  },
  cancellationReason: {
    type: String,
    trim: true,
  },
  emailNotifications: {
    confirmationSent: {
      type: Boolean,
      default: false,
    },
    cancellationSent: {
      type: Boolean,
      default: false,
    },
    reminderSent: {
      type: Boolean,
      default: false,
    },
    confirmationSentAt: Date,
    cancellationSentAt: Date,
    reminderSentAt: Date,
  },
  originalPrice: {
    // Snapshot of the service's price at booking time, so "My Bookings" can still
    // show a struck-through original price even if the service's price changes later.
    type: Number,
    required: true,
  },
  totalPrice: {
    type: Number,
    required: true,
  },
  location: {
    type: String,
    required: true,
    trim: true,
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Booking', bookingSchema);
