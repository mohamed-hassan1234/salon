/**
 * [Admin] Upload a service/product image to the local uploads folder.
 * @route POST /api/upload
 */
exports.uploadImage = (req, res) => {
  if (!req.file) {
    return res.status(400).json({ success: false, message: 'No image file was provided.' });
  }
  res.status(201).json({ success: true, message: 'Image uploaded successfully', data: { url: `/uploads/services/${req.file.filename}` } });
};
