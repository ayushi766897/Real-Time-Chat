const express = require('express');
const {
  logoutUser,
  getUserProfile,
  updateUserProfile,
  getUsers,
  getUserById,
  updateUserRole,
  deleteUser,
} = require('../controllers/userController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

router.route('/logout').post(protect, logoutUser);
router.route('/profile').get(protect, getUserProfile).put(protect, updateUserProfile);
router.route('/').get(protect, getUsers);
router.route('/:id').get(protect, getUserById);
router.route('/:id/role').put(protect, updateUserRole);
router.route('/:id').delete(protect, deleteUser);

module.exports = router;