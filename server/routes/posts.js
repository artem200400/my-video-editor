const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const Post = require('../models/Post');
const auth = require('../middleware/auth');

// Налаштування для збереження зображень
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    cb(null, Date.now() + path.extname(file.originalname));
  }
});
const upload = multer({ storage });

// Створення нового поста
router.post('/', auth, upload.single('image'), async (req, res) => {
  try {
    const newPost = new Post({
      author: req.user.id,
      image: `/uploads/${req.file.filename}`,
      caption: req.body.caption
    });
    await newPost.save();
    res.status(201).json(newPost);
  } catch (err) {
    res.status(500).json({ msg: 'Помилка при створенні поста' });
  }
});

// Отримання всіх постів
router.get('/', auth, async (req, res) => {
  try {
    const posts = await Post.find()
      .populate('author', 'username avatar')
      .populate('comments.user', 'username avatar')
      .sort({ createdAt: -1 });
    res.json(posts);
  } catch (err) {
    res.status(500).json({ msg: 'Помилка при отриманні постів' });
  }
});

// Лайк/анлайк поста
router.post('/:id/like', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    if (!post.likes.includes(req.user.id)) {
      post.likes.push(req.user.id);
    } else {
      post.likes = post.likes.filter(userId => userId.toString() !== req.user.id);
    }
    await post.save();
    res.json({ likes: post.likes.length });
  } catch (err) {
    res.status(500).json({ msg: 'Помилка при лайкуванні поста' });
  }
});

// Додавання коментаря
router.post('/:id/comment', auth, async (req, res) => {
  try {
    const post = await Post.findById(req.params.id);
    post.comments.push({ user: req.user.id, text: req.body.text });
    await post.save();
    res.json(post.comments);
  } catch (err) {
    res.status(500).json({ msg: 'Помилка при додаванні коментаря' });
  }
});

module.exports = router;
