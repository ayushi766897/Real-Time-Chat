const express = require('express');
const {
  upload,
  uploadFile,
  getFileById,
} = require('../controllers/uploadController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/').post(protect, upload, uploadFile);
router.route('/:id').get(protect, getFileById);

module.exports = router;