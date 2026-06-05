const Post = require('../models/Post');
const Comment = require('../models/Comment');
const Notification = require('../models/Notification');
const User = require('../models/User');

// @desc    Create a post
// @route   POST /api/posts
// @access  Private
const createPost = async (req, res, next) => {
  try {
    const { caption } = req.body;
    const image = req.file ? `/uploads/${req.file.filename}` : '';

    if (!caption && !image) {
      return res.status(400).json({ success: false, message: 'Post must have a caption or image.' });
    }

    const post = await Post.create({ user: req.user._id, caption, image });
    await post.populate('user', 'username profilePicture');

    res.status(201).json({ success: true, message: 'Post created!', post });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all posts (global feed)
// @route   GET /api/posts
// @access  Private
const getAllPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const posts = await Post.find()
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'username profilePicture')
      .populate({ path: 'comments', populate: { path: 'user', select: 'username profilePicture' } });

    const total = await Post.countDocuments();

    res.status(200).json({
      success: true,
      posts,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get feed posts (from followed users)
// @route   GET /api/posts/feed
// @access  Private
const getFeedPosts = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = parseInt(req.query.limit) || 10;
    const skip = (page - 1) * limit;

    const currentUser = await User.findById(req.user._id);
    const followingIds = [...currentUser.following, req.user._id];

    const posts = await Post.find({ user: { $in: followingIds } })
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('user', 'username profilePicture')
      .populate({ path: 'comments', populate: { path: 'user', select: 'username profilePicture' } });

    const total = await Post.countDocuments({ user: { $in: followingIds } });

    res.status(200).json({
      success: true,
      posts,
      pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single post
// @route   GET /api/posts/:id
// @access  Private
const getPost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id)
      .populate('user', 'username profilePicture')
      .populate({ path: 'comments', populate: { path: 'user', select: 'username profilePicture' } });

    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });

    res.status(200).json({ success: true, post });
  } catch (error) {
    next(error);
  }
};

// @desc    Update own post
// @route   PUT /api/posts/:id
// @access  Private
const updatePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });

    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this post.' });
    }

    const { caption } = req.body;
    if (caption !== undefined) post.caption = caption;
    if (req.file) post.image = `/uploads/${req.file.filename}`;

    await post.save();
    await post.populate('user', 'username profilePicture');

    res.status(200).json({ success: true, message: 'Post updated!', post });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete own post
// @route   DELETE /api/posts/:id
// @access  Private
const deletePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });

    if (post.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this post.' });
    }

    await Comment.deleteMany({ post: post._id });
    await post.deleteOne();

    res.status(200).json({ success: true, message: 'Post deleted.' });
  } catch (error) {
    next(error);
  }
};

// @desc    Like a post
// @route   POST /api/posts/like/:id
// @access  Private
const likePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });

    if (post.likes.includes(req.user._id)) {
      return res.status(400).json({ success: false, message: 'Post already liked.' });
    }

    post.likes.push(req.user._id);
    await post.save();

    // Notify post owner (not self)
    if (post.user.toString() !== req.user._id.toString()) {
      await Notification.create({
        recipient: post.user,
        sender: req.user._id,
        type: 'like',
        post: post._id,
        message: `${req.user.username} liked your post.`,
      });
    }

    res.status(200).json({ success: true, message: 'Post liked!', likesCount: post.likes.length });
  } catch (error) {
    next(error);
  }
};

// @desc    Unlike a post
// @route   POST /api/posts/unlike/:id
// @access  Private
const unlikePost = async (req, res, next) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, message: 'Post not found.' });

    if (!post.likes.includes(req.user._id)) {
      return res.status(400).json({ success: false, message: 'Post not liked yet.' });
    }

    post.likes = post.likes.filter((id) => id.toString() !== req.user._id.toString());
    await post.save();

    res.status(200).json({ success: true, message: 'Post unliked.', likesCount: post.likes.length });
  } catch (error) {
    next(error);
  }
};

// @desc    Search posts by caption
// @route   GET /api/posts/search?q=
// @access  Private
const searchPosts = async (req, res, next) => {
  try {
    const { q } = req.query;
    if (!q) return res.status(200).json({ success: true, posts: [] });

    const posts = await Post.find({ caption: { $regex: q, $options: 'i' } })
      .sort({ createdAt: -1 })
      .populate('user', 'username profilePicture')
      .limit(20);

    res.status(200).json({ success: true, posts });
  } catch (error) {
    next(error);
  }
};

// @desc    Get posts by user
// @route   GET /api/posts/user/:userId
// @access  Private
const getUserPosts = async (req, res, next) => {
  try {
    const posts = await Post.find({ user: req.params.userId })
      .sort({ createdAt: -1 })
      .populate('user', 'username profilePicture')
      .populate({ path: 'comments', populate: { path: 'user', select: 'username profilePicture' } });

    res.status(200).json({ success: true, posts });
  } catch (error) {
    next(error);
  }
};

module.exports = { createPost, getAllPosts, getFeedPosts, getPost, updatePost, deletePost, likePost, unlikePost, searchPosts, getUserPosts };
