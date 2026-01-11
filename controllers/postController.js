const db = require('../config/database');
const fs = require('fs');
const path = require('path');

// Get all posts
exports.getAllPosts = (req, res) => {
  const sql = `
    SELECT posts.*, users.name as author_name, users.email as author_email
    FROM posts
    JOIN users ON posts.user_id = users.id
    ORDER BY posts.created_at DESC
  `;
  
  db.query(sql, (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Database error',
        error: err.message
      });
    }
    
    res.json({
      success: true,
      count: results.length,
      data: results
    });
  });
};

// Get single post
exports.getPostById = (req, res) => {
  const sql = `
    SELECT posts.*, users.name as author_name, users.email as author_email
    FROM posts
    JOIN users ON posts.user_id = users.id
    WHERE posts.id = ?
  `;
  
  db.query(sql, [req.params.id], (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Database error',
        error: err.message
      });
    }
    
    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    res.json({
      success: true,
      data: results[0]
    });
  });
};

// Create post
exports.createPost = (req, res) => {
  const { title, content } = req.body;
  
  if (!title || !content) {
    return res.status(400).json({
      success: false,
      message: 'Title and content are required'
    });
  }
  
  const image = req.file ? req.file.filename : null;
  const sql = 'INSERT INTO posts (title, content, image, user_id) VALUES (?, ?, ?, ?)';
  
  db.query(sql, [title, content, image, req.user.id], (err, result) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Database error',
        error: err.message
      });
    }
    
    res.status(201).json({
      success: true,
      message: 'Post created successfully',
      data: {
        id: result.insertId,
        title,
        content,
        image,
        user_id: req.user.id
      }
    });
  });
};

// Update post
exports.updatePost = (req, res) => {
  const postId = req.params.id;
  
  // Check if post exists and belongs to user
  const checkSql = 'SELECT * FROM posts WHERE id = ?';
  db.query(checkSql, [postId], (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Database error',
        error: err.message
      });
    }
    
    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    const post = results[0];
    
    if (post.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only update your own posts'
      });
    }
    
    const { title, content } = req.body;
    let updates = [];
    let values = [];
    
    if (title) {
      updates.push('title = ?');
      values.push(title);
    }
    if (content) {
      updates.push('content = ?');
      values.push(content);
    }
    if (req.file) {
      updates.push('image = ?');
      values.push(req.file.filename);
      
      // Delete old image
      if (post.image) {
        const oldImagePath = path.join(__dirname, '..', 'uploads', post.image);
        if (fs.existsSync(oldImagePath)) {
          fs.unlinkSync(oldImagePath);
        }
      }
    }
    
    if (updates.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }
    
    values.push(postId);
    const updateSql = `UPDATE posts SET ${updates.join(', ')} WHERE id = ?`;
    
    db.query(updateSql, values, (err, result) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: 'Database error',
          error: err.message
        });
      }
      
      res.json({
        success: true,
        message: 'Post updated successfully'
      });
    });
  });
};

// Delete post
exports.deletePost = (req, res) => {
  const postId = req.params.id;
  
  // Check if post exists and belongs to user
  const checkSql = 'SELECT * FROM posts WHERE id = ?';
  db.query(checkSql, [postId], (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Database error',
        error: err.message
      });
    }
    
    if (results.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Post not found'
      });
    }
    
    const post = results[0];
    
    if (post.user_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You can only delete your own posts'
      });
    }
    
    // Delete image if exists
    if (post.image) {
      const imagePath = path.join(__dirname, '..', 'uploads', post.image);
      if (fs.existsSync(imagePath)) {
        fs.unlinkSync(imagePath);
      }
    }
    
    const deleteSql = 'DELETE FROM posts WHERE id = ?';
    db.query(deleteSql, [postId], (err, result) => {
      if (err) {
        return res.status(500).json({
          success: false,
          message: 'Database error',
          error: err.message
        });
      }
      
      res.json({
        success: true,
        message: 'Post deleted successfully'
      });
    });
  });
};

// Get user's posts
exports.getUserPosts = (req, res) => {
  const sql = `
    SELECT posts.*, users.name as author_name
    FROM posts
    JOIN users ON posts.user_id = users.id
    WHERE posts.user_id = ?
    ORDER BY posts.created_at DESC
  `;
  
  db.query(sql, [req.user.id], (err, results) => {
    if (err) {
      return res.status(500).json({
        success: false,
        message: 'Database error',
        error: err.message
      });
    }
    
    res.json({
      success: true,
      count: results.length,
      data: results
    });
  });
};
