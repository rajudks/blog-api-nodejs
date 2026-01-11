const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const authenticateToken = require('../middleware/auth');
const upload = require('../middleware/upload');

router.get('/', postController.getAllPosts);
router.get('/my-posts', authenticateToken, postController.getUserPosts);
router.get('/:id', postController.getPostById);
router.post('/', authenticateToken, upload.single('image'), postController.createPost);
router.put('/:id', authenticateToken, upload.single('image'), postController.updatePost);
router.delete('/:id', authenticateToken, postController.deletePost);

module.exports = router;
