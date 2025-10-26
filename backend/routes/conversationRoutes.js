const express = require('express');
const {
  createConversation,
  getConversations,
  updateConversation,
  addToGroup,
  removeFromGroup,
} = require('../controllers/conversationController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/').post(protect, createConversation).get(protect, getConversations);
router.route('/:id').put(protect, updateConversation);
router.route('/:id/add').put(protect, addToGroup);
router.route('/:id/remove').put(protect, removeFromGroup);

module.exports = router;