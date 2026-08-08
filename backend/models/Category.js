const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  group: {
    type: String,
    enum: ['beauty', 'rental', 'graduation'],
    default: 'beauty',
  },
}, {
  timestamps: true,
});

module.exports = mongoose.model('Category', categorySchema);
