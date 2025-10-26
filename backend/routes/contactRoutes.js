const express = require('express');
const {
  getContacts,
  addContact,
  removeContact,
  searchContacts,
  updateStatus
} = require('../controllers/contactController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/').get(protect, getContacts).post(protect, addContact);
router.route('/:id').delete(protect, removeContact);
router.route('/search').get(protect, searchContacts);
router.route('/status').put(protect, updateStatus);

module.exports = router;