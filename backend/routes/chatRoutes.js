const express = require('express');
const {
  accessChat,
  fetchChats,
  createGroupChat,
  renameGroup,
  addToGroup,
  removeFromGroup,
  sendMessage,
  getAllMessages,
} = require('../controllers/chatController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/').post(protect, accessChat).get(protect, fetchChats);
router.route('/group').post(protect, createGroupChat);
router.route('/rename').put(protect, renameGroup);
router.route('/group-add').put(protect, addToGroup);
router.route('/group-remove').put(protect, removeFromGroup);

router.route('/:chatId/messages').post(protect, sendMessage).get(protect, getAllMessages);

module.exports = router;