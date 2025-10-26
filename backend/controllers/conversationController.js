const Chat = require('../models/Chat');
const Message = require('../models/Message');
const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Create or access a chat
// @route   POST /api/conversations
// @access  Private
const createConversation = asyncHandler(async (req, res) => {
  const { members, isGroup, title } = req.body;

  if (isGroup && (!title || !members || members.length < 2)) {
    res.status(400);
    throw new Error('Group chat must have a title and at least 2 members');
  }

  if (!isGroup && (!members || members.length !== 2)) {
    res.status(400);
    throw new Error('One-to-one chat must have exactly 2 members');
  }

  try {
    if (isGroup) {
      // Create group chat
      const groupChat = await Chat.create({
        chatName: title,
        isGroupChat: true,
        users: members,
        groupAdmin: req.user._id,
      });

      const fullGroupChat = await Chat.findOne({ _id: groupChat._id })
        .populate('users', '-password')
        .populate('groupAdmin', '-password');

      res.status(201).json(fullGroupChat);
    } else {
      // Check if one-to-one chat already exists
      let chat = await Chat.findOne({
        isGroupChat: false,
        $and: [
          { users: { $elemMatch: { $eq: req.user._id } } },
          { users: { $elemMatch: { $eq: members[0] } } },
        ],
      })
        .populate('users', '-password')
        .populate('latestMessage');

      if (chat) {
        res.status(200).json(chat);
      } else {
        // Create new one-to-one chat
        const chatData = {
          chatName: 'sender',
          isGroupChat: false,
          users: [req.user._id, members[0]],
        };

        const createdChat = await Chat.create(chatData);
        const fullChat = await Chat.findOne({ _id: createdChat._id }).populate(
          'users',
          '-password'
        );
        res.status(201).json(fullChat);
      }
    }
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
});

// @desc    Get all conversations for a user
// @route   GET /api/conversations
// @access  Private
const getConversations = asyncHandler(async (req, res) => {
  try {
    const chats = await Chat.find({
      users: { $elemMatch: { $eq: req.user._id } },
    })
      .populate('users', '-password')
      .populate('groupAdmin', '-password')
      .populate('latestMessage')
      .sort({ updatedAt: -1 });

    res.status(200).json(chats);
  } catch (error) {
    res.status(400);
    throw new Error(error.message);
  }
});

// @desc    Update group chat
// @route   PUT /api/conversations/:id
// @access  Private
const updateConversation = asyncHandler(async (req, res) => {
  const { title } = req.body;

  const chat = await Chat.findById(req.params.id);

  if (!chat) {
    res.status(404);
    throw new Error('Chat not found');
  }

  // Check if user is admin of group
  if (chat.isGroupChat && chat.groupAdmin.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Only group admin can update the group');
  }

  chat.chatName = title || chat.chatName;

  const updatedChat = await chat.save();

  res.json(updatedChat);
});

// @desc    Add user to group chat
// @route   PUT /api/conversations/:id/add
// @access  Private
const addToGroup = asyncHandler(async (req, res) => {
  const { userId } = req.body;

  const chat = await Chat.findById(req.params.id);

  if (!chat) {
    res.status(404);
    throw new Error('Chat not found');
  }

  // Check if user is admin of group
  if (chat.isGroupChat && chat.groupAdmin.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Only group admin can add users');
  }

  // Check if user is already in the group
  if (chat.users.includes(userId)) {
    res.status(400);
    throw new Error('User already in the group');
  }

  chat.users.push(userId);

  const updatedChat = await chat.save();

  res.json(updatedChat);
});

// @desc    Remove user from group chat
// @route   PUT /api/conversations/:id/remove
// @access  Private
const removeFromGroup = asyncHandler(async (req, res) => {
  const { userId } = req.body;

  const chat = await Chat.findById(req.params.id);

  if (!chat) {
    res.status(404);
    throw new Error('Chat not found');
  }

  // Check if user is admin of group
  if (chat.isGroupChat && chat.groupAdmin.toString() !== req.user._id.toString()) {
    res.status(401);
    throw new Error('Only group admin can remove users');
  }

  // Check if user is in the group
  if (!chat.users.includes(userId)) {
    res.status(400);
    throw new Error('User not in the group');
  }

  // Remove user from group
  chat.users = chat.users.filter(user => user.toString() !== userId.toString());

  const updatedChat = await chat.save();

  res.json(updatedChat);
});

module.exports = {
  createConversation,
  getConversations,
  updateConversation,
  addToGroup,
  removeFromGroup,
};