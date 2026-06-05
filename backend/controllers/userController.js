const User = require('../models/User');
const Post = require('../models/Post');
const Notification = require('../models/Notification');

// @desc    Get user profile
// @route   GET /api/users/profile/:id
// @access  Private
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id)
      .select('-password')
      .populate('followers', 'username profilePicture')
      .populate('following', 'username profilePicture');

    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });

    const postCount = await Post.countDocuments({ user: user._id });

    res.status(200).json({ success: true, user, postCount });
  } catch (error) {
    next(error);
  }
};

// @desc    Update own profile
// @route   PUT /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const { bio, username } = req.body;
    const updateData = {};

    if (bio !== undefined) updateData.bio = bio;
    if (username) {
      const exists = await User.findOne({ username, _id: { $ne: req.user._id } });
      if (exists) return res.status(400).json({ success: false, message: 'Username already taken.' });
      updateData.username = username;
    }

    if (req.file) {
      updateData.profilePicture = `/uploads/${req.file.filename}`;
    }

    const user = await User.findByIdAndUpdate(req.user._id, updateData, { new: true, runValidators: true }).select('-password');

    res.status(200).json({ success: true, message: 'Profile updated!', user });
  } catch (error) {
    next(error);
  }
};

// @desc    Follow a user
// @route   POST /api/users/follow/:id
// @access  Private
const followUser = async (req, res, next) => {
  try {
    const targetId = req.params.id;
    const myId = req.user._id;

    if (targetId === myId.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot follow yourself.' });
    }

    const target = await User.findById(targetId);
    if (!target) return res.status(404).json({ success: false, message: 'User not found.' });

    if (target.followers.includes(myId)) {
      return res.status(400).json({ success: false, message: 'You are already following this user.' });
    }

    await User.findByIdAndUpdate(targetId, { $push: { followers: myId } });
    await User.findByIdAndUpdate(myId, { $push: { following: targetId } });

    // Create notification
    await Notification.create({
      recipient: targetId,
      sender: myId,
      type: 'follow',
      message: `${req.user.username} started following you.`,
    });

    res.status(200).json({ success: true, message: `Now following ${target.username}.` });
  } catch (error) {
    next(error);
  }
};

// @desc    Unfollow a user
// @route   POST /api/users/unfollow/:id
// @access  Private
const unfollowUser = async (req, res, next) => {
  try {
    const targetId = req.params.id;
    const myId = req.user._id;

    if (targetId === myId.toString()) {
      return res.status(400).json({ success: false, message: 'You cannot unfollow yourself.' });
    }

    const target = await User.findById(targetId);
    if (!target) return res.status(404).json({ success: false, message: 'User not found.' });

    await User.findByIdAndUpdate(targetId, { $pull: { followers: myId } });
    await User.findByIdAndUpdate(myId, { $pull: { following: targetId } });

    res.status(200).json({ success: true, message: `Unfollowed ${target.username}.` });
  } catch (error) {
    next(error);
  }
};

// @desc    Search users
// @route   GET /api/users/search?q=
// @access  Private
const searchUsers = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(200).json({ success: true, users: [] });

    const users = await User.find({
      username: { $regex: q, $options: 'i' },
      _id: { $ne: req.user._id },
    }).select('username profilePicture bio').limit(20);

    res.status(200).json({ success: true, users });
  } catch (error) {
    next(error);
  }
};

// @desc    Get followers list
// @route   GET /api/users/:id/followers
// @access  Private
const getFollowers = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).populate('followers', 'username profilePicture bio');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.status(200).json({ success: true, followers: user.followers });
  } catch (error) {
    next(error);
  }
};

// @desc    Get following list
// @route   GET /api/users/:id/following
// @access  Private
const getFollowing = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).populate('following', 'username profilePicture bio');
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    res.status(200).json({ success: true, following: user.following });
  } catch (error) {
    next(error);
  }
};

module.exports = { getUserProfile, updateProfile, followUser, unfollowUser, searchUsers, getFollowers, getFollowing };
