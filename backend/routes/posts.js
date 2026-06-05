const express = require('express');
const router = express.Router();
const {
  createPost, getAllPosts, getFeedPosts, getPost,
  updatePost, deletePost, likePost, unlikePost, searchPosts, getUserPosts
} = require('../controllers/postController');
const { protect } = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/feed', protect, getFeedPosts);
router.get('/search', protect, searchPosts);
router.get('/user/:userId', protect, getUserPosts);
router.post('/', protect, upload.single('image'), createPost);
router.get('/', protect, getAllPosts);
router.get('/:id', protect, getPost);
router.put('/:id', protect, upload.single('image'), updatePost);
router.delete('/:id', protect, deletePost);
router.post('/like/:id', protect, likePost);
router.post('/unlike/:id', protect, unlikePost);

module.exports = router;
