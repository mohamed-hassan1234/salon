const ServiceProduct = require('../models/ServiceProduct');

/**
 * Cross-field discount validation, done here instead of in the schema because
 * Mongoose's `this` inside a validator doesn't reliably refer to the full document
 * under findByIdAndUpdate (only the Query). `existing` is null on create.
 */
function validateDiscount(body, existing) {
  const originalPrice = body.originalPrice != null ? Number(body.originalPrice) : existing?.originalPrice;
  const hasDiscountField = Object.prototype.hasOwnProperty.call(body, 'discountPrice');
  const discountPrice = hasDiscountField
    ? (body.discountPrice === null || body.discountPrice === '' ? null : Number(body.discountPrice))
    : existing?.discountPrice ?? null;
  const hasExpiryField = Object.prototype.hasOwnProperty.call(body, 'discountExpiryDate');
  const discountExpiryDate = hasExpiryField
    ? (body.discountExpiryDate || null)
    : existing?.discountExpiryDate ?? null;

  if (discountPrice != null) {
    if (originalPrice != null && discountPrice >= originalPrice) {
      return 'Discount price must be less than the original price.';
    }
    if (!discountExpiryDate) {
      return 'Set a discount expiry date so the discount actually goes live.';
    }
    if (new Date(discountExpiryDate) <= new Date()) {
      return 'Discount expiry date must be in the future.';
    }
  }
  return null;
}

/**
 * Get all services and products, optionally filtered by category or discount status.
 * @route GET /api/services
 */
exports.getAllServices = async (req, res) => {
  try {
    const { category, hasDiscount } = req.query;
    
    // Build query based on filters
    const query = { isAvailable: true };
    
    if (category) {
      query.category = category;
    }
    
    // If filtering by active discounts
    if (hasDiscount === 'true') {
      query.discountPrice = { $exists: true, $ne: null };
      query.discountExpiryDate = { $gt: new Date() };
    }

    const services = await ServiceProduct.find(query).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: services.length,
      data: services,
    });
  } catch (error) {
    console.error('Error fetching services:', error);
    res.status(500).json({
      success: false,
      message: 'Server error while fetching services',
      error: error.message
    });
  }
};

/**
 * Get a single service/product by ID.
 * @route GET /api/services/:id
 */
exports.getServiceById = async (req, res) => {
  try {
    const service = await ServiceProduct.findById(req.params.id);

    if (!service) {
      return res.status(404).json({ success: false, message: 'Service/Product not found' });
    }

    res.status(200).json({ success: true, data: service });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};

/**
 * [Admin] Get every service/product, including unavailable ones — no isAvailable filter.
 * @route GET /api/services/admin/all
 */
exports.getAllServicesAdmin = async (req, res) => {
  try {
    const services = await ServiceProduct.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, count: services.length, data: services });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error while fetching services', error: error.message });
  }
};

/**
 * [Admin] Create a new service or rental product.
 * @route POST /api/services
 */
exports.createService = async (req, res) => {
  try {
    const discountError = validateDiscount(req.body, null);
    if (discountError) {
      return res.status(400).json({ success: false, message: discountError });
    }

    const service = await ServiceProduct.create(req.body);
    res.status(201).json({ success: true, message: 'Service created successfully', data: service });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to create service', error: error.message });
  }
};

/**
 * [Admin] Update a service or rental product (including its discount fields).
 * @route PUT /api/services/:id
 */
exports.updateService = async (req, res) => {
  try {
    const existing = await ServiceProduct.findById(req.params.id);
    if (!existing) {
      return res.status(404).json({ success: false, message: 'Service/Product not found' });
    }

    const discountError = validateDiscount(req.body, existing);
    if (discountError) {
      return res.status(400).json({ success: false, message: discountError });
    }

    const service = await ServiceProduct.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    res.status(200).json({ success: true, message: 'Service updated successfully', data: service });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to update service', error: error.message });
  }
};

/**
 * [Admin] Delete a service or rental product.
 * @route DELETE /api/services/:id
 */
exports.deleteService = async (req, res) => {
  try {
    const service = await ServiceProduct.findByIdAndDelete(req.params.id);
    if (!service) {
      return res.status(404).json({ success: false, message: 'Service/Product not found' });
    }
    res.status(200).json({ success: true, message: 'Service deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error', error: error.message });
  }
};
