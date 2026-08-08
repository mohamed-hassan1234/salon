const Location = require('../models/Location');

/**
 * Get every location. Public — used to populate customer + admin dropdowns.
 * @route GET /api/locations
 */
exports.getAllLocations = async (req, res) => {
  try {
    const locations = await Location.find().sort({ name: 1 });
    res.status(200).json({ success: true, count: locations.length, data: locations });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error while fetching locations', error: error.message });
  }
};

/**
 * [Admin] Create a new location.
 * @route POST /api/locations
 */
exports.createLocation = async (req, res) => {
  try {
    const { name } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ success: false, message: 'Location name is required.' });
    }

    const existing = await Location.findOne({ name: name.trim() });
    if (existing) {
      return res.status(400).json({ success: false, message: 'A location with this name already exists.' });
    }

    const location = await Location.create({ name: name.trim() });
    res.status(201).json({ success: true, message: 'Location created successfully', data: location });
  } catch (error) {
    res.status(400).json({ success: false, message: 'Failed to create location', error: error.message });
  }
};
