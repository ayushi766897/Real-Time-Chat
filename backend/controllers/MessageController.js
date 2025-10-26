const Message = require('../models/Message');
const Chat = require('../models/Chat');
const User = require('../models/User');
const File = require('../models/File');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Send a message
// @route   POST /api/conversations/:id/messages
// @access  Private
const sendMessage = asyncHandler(async (req, res) => {
  const { content, messageType = 'text', fileUrl = '', fileName = '', fileSize = 0 } = req.body;
  const { id: chatId } = req.params;

  if (!content && messageType === 'text') {
    res.status(400);
    throw new Error('Message content is required');
  }

  if (!chatId) {
    res.status(400);
    throw new Error('Chat ID is required');
  }

  const newMessage = {
    sender: req.user._id,
    content: content,
    chat: chatId,
    messageType: messageType,
    fileUrl: fileUrl,
    fileName: fileName,
    fileSize: fileSize,
    readBy: [req.user._id], // Sender has read their own message
  };

  try {
    let message = await Message.create(newMessage);

    message = await message.populate('sender', 'name avatar');
    message = await message.populate('chat');
    message = await User.populate(message, {
      path: 'chat.users',
      select: 'name avatar email isOnline lastSeen',
    });

    await Chat.findByIdAndUpdate(chatId, {
      latestMessage: message,
    });

    res.json(message);
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
});

// @desc    Get all messages in a chat with pagination
// @route   GET /api/conversations/:id/messages
// @access  Private
const getAllMessages = asyncHandler(async (req, res) => {
  const { limit = 20, before } = req.query;
  const { id: chatId } = req.params;

  try {
    let query = { chat: chatId };
    
    // If before parameter is provided, fetch messages older than that
    if (before) {
      query.createdAt = { $lt: new Date(before) };
    }

    const messages = await Message.find(query)
      .populate('sender', 'name avatar')
      .populate('chat')
      .sort({ createdAt: -1 })
      .limit(parseInt(limit));

    // Reverse to show newest first
    res.json(messages.reverse());
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
});

// @desc    Mark messages as read
// @route   PUT /api/messages/read
// @access  Private
const markAsRead = asyncHandler(async (req, res) => {
  const { messageIds } = req.body;

  if (!messageIds || !Array.isArray(messageIds)) {
    res.status(400);
    throw new Error('Message IDs are required');
  }

  try {
    // Update each message to mark as read
    const updatedMessages = await Promise.all(
      messageIds.map(async (messageId) => {
        const message = await Message.findById(messageId);
        
        if (message) {
          // Add user to readBy array if not already there
          if (!message.readBy.includes(req.user._id)) {
            message.readBy.push(req.user._id);
            await message.save();
          }
          return message;
        }
        return null;
      })
    );

    // Filter out null values
    const validMessages = updatedMessages.filter(msg => msg !== null);

    res.json(validMessages);
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
});

// @desc    Soft delete a message
// @route   DELETE /api/messages/:id
// @access  Private
const deleteMessage = asyncHandler(async (req, res) => {
  try {
    const message = await Message.findById(req.params.id);

    if (!message) {
      res.status(404);
      throw new Error('Message not found');
    }

    // Check if user is owner of message or admin
    if (message.sender.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
      res.status(401);
      throw new Error('User not authorized');
    }

    message.isDeleted = true;
    await message.save();

    res.json({ message: 'Message removed successfully' });
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
});

module.exports = {
  sendMessage,
  getAllMessages,
  markAsRead,
  deleteMessage,
};