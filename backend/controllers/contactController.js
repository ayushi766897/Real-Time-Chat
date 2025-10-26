const User = require('../models/User');
const asyncHandler = require('../utils/asyncHandler');

// @desc    Get all contacts for a user
// @route   GET /api/contacts
// @access  Private
const getContacts = asyncHandler(async (req, res) => {
  try {
    const user = await User.findById(req.user._id).populate('contacts', 'name email phoneNumber avatar isOnline lastSeen status');
    
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    
    res.json(user.contacts);
  } catch (error) {
    res.status(500);
    throw new Error('Failed to fetch contacts');
  }
});

// @desc    Add a contact
// @route   POST /api/contacts
// @access  Private
const addContact = asyncHandler(async (req, res) => {
  const { contactId } = req.body;
  
  if (!contactId) {
    res.status(400);
    throw new Error('Contact ID is required');
  }
  
  try {
    // Check if contact exists
    const contact = await User.findById(contactId);
    if (!contact) {
      res.status(404);
      throw new Error('Contact not found');
    }
    
    // Add contact to user's contacts
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    
    // Check if contact already exists
    if (user.contacts.includes(contactId)) {
      res.status(400);
      throw new Error('Contact already exists');
    }
    
    user.contacts.push(contactId);
    await user.save();
    
    // Also add user to contact's contacts (mutual contacts)
    if (!contact.contacts.includes(req.user._id)) {
      contact.contacts.push(req.user._id);
      await contact.save();
    }
    
    res.json({ message: 'Contact added successfully' });
  } catch (error) {
    res.status(500);
    throw new Error('Failed to add contact');
  }
});

// @desc    Remove a contact
// @route   DELETE /api/contacts/:id
// @access  Private
const removeContact = asyncHandler(async (req, res) => {
  const { id: contactId } = req.params;
  
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    
    // Remove contact from user's contacts
    user.contacts = user.contacts.filter(contact => contact.toString() !== contactId);
    await user.save();
    
    res.json({ message: 'Contact removed successfully' });
  } catch (error) {
    res.status(500);
    throw new Error('Failed to remove contact');
  }
});

// @desc    Search contacts by phone number or name
// @route   GET /api/contacts/search?query=
// @access  Private
const searchContacts = asyncHandler(async (req, res) => {
  const { query } = req.query;
  
  if (!query) {
    res.status(400);
    throw new Error('Search query is required');
  }
  
  try {
    // Search for users by name or phone number
    const users = await User.find({
      $and: [
        {
          $or: [
            { name: { $regex: query, $options: 'i' } },
            { phoneNumber: { $regex: query, $options: 'i' } }
          ]
        },
        { _id: { $ne: req.user._id } } // Exclude current user
      ]
    }).select('name email phoneNumber avatar isOnline lastSeen status');
    
    res.json(users);
  } catch (error) {
    res.status(500);
    throw new Error('Failed to search contacts');
  }
});

// @desc    Update user status
// @route   PUT /api/contacts/status
// @access  Private
const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  
  if (!status) {
    res.status(400);
    throw new Error('Status is required');
  }
  
  try {
    const user = await User.findById(req.user._id);
    if (!user) {
      res.status(404);
      throw new Error('User not found');
    }
    
    user.status = status;
    await user.save();
    
    res.json({ 
      message: 'Status updated successfully',
      status: user.status
    });
  } catch (error) {
    res.status(500);
    throw new Error('Failed to update status');
  }
});

module.exports = {
  getContacts,
  addContact,
  removeContact,
  searchContacts,
  updateStatus
};