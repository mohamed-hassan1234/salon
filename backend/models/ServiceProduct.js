const mongoose = require('mongoose');

const serviceProductSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  somaliName: {
    type: String,
    trim: true,
  },
  isNewArrival: {
    type: Boolean,
    default: false,
  },
  description: {
    type: String,
    required: true,
  },
  category: {
    // Admin-managed via the Category collection — kept as a plain string here
    // (rather than an enum) so new categories don't require a schema change.
    type: String,
    required: true,
    trim: true,
  },
  images: [{
    type: String,
    required: true,
  }],
  originalPrice: {
    type: Number,
    required: true,
    min: 0,
  },
  discountPrice: {
    // Cross-field validation against originalPrice happens in serviceController
    // (Mongoose's `this` doesn't reliably refer to the document under findByIdAndUpdate).
    type: Number,
    min: 0,
  },
  discountExpiryDate: {
    type: Date,
  },
  location: {
    // Admin-managed via the Location collection — see note on `category` above.
    type: String,
    required: true,
    trim: true,
  },
  durationMinutes: {
    type: Number,
    default: 60, // Default duration, primarily for services
  },
  isAvailable: {
    type: Boolean,
    default: true,
  }
}, {
  timestamps: true
});

// Virtual to determine if the discount is currently active
serviceProductSchema.virtual('isDiscountActive').get(function() {
  if (this.discountPrice && this.discountExpiryDate) {
    return new Date() < this.discountExpiryDate;
  }
  return false;
});

// Ensure virtuals are included in JSON/Object conversions
serviceProductSchema.set('toJSON', { virtuals: true });
serviceProductSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('ServiceProduct', serviceProductSchema);
