const express = require('express');
const router = express.Router();
const { getUserProfile, updateProfile, followUser, unfollowUser, searchUsers, getFollowers, getFollowing } = require('../controllers/userController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/search', protect, searchUsers);
router.get('/:id/followers', protect, getFollowers);
router.get('/:id/following', protect, getFollowing);
router.get('/profile/:id', protect, getUserProfile);
router.put('/profile', protect, upload.single('profilePicture'), updateProfile);
router.post('/follow/:id', protect, followUser);
router.post('/unfollow/:id', protect, unfollowUser);

module.exports = router;
