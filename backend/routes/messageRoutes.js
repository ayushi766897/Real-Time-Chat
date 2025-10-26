const express = require('express');
const {
  sendMessage,
  getAllMessages,
  markAsRead,
  deleteMessage,
} = require('../controllers/MessageController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/:id/messages').post(protect, sendMessage).get(protect, getAllMessages);
router.route('/read').put(protect, markAsRead);
router.route('/:id').delete(protect, deleteMessage);

module.exports = router;