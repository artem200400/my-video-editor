// routes/avatar.js
const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const User = require('../models/User');
const auth = require('../middleware/auth');

// Створити папку, якщо нема
const avatarDir = path.join(__dirname, '..', 'public', 'avatars');
if (!fs.existsSync(avatarDir)) {
  fs.mkdirSync(avatarDir, { recursive: true });
}


const storage = multer.diskStorage({
  destination: avatarDir,
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${req.user.id}_avatar${ext}`);
  }
});
const upload = multer({ storage });

// 🔄 Завантаження аватарки
router.post('/upload-avatar', auth, upload.single('avatar'), async (req, res) => {
  try {
    const avatarPath = `/avatars/${req.file.filename}`;
    
    const updatedUser = await User.findByIdAndUpdate(
      req.user.id,
      { avatar: avatarPath },
      { new: true }
    );

    if (!updatedUser) {
      return res.status(404).json({ msg: 'User not found' });
    }

    res.json({ msg: 'Avatar updated', user: updatedUser });
  } catch (err) {
    console.error('❌ Upload error:', err);
    res.status(500).json({ msg: 'Server error' });
  }
});

module.exports = router;
