const express = require('express');
const router = express.Router();
const { spawn } = require('child_process');
const path = require('path');
const fs = require('fs');
const multer = require('multer');

const Video = require('../models/Video');
const auth = require('../middleware/auth');

// === ЗВИЧАЙНИЙ storage для /upload (готові файли) ===
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => cb(null, Date.now() + '_' + file.originalname)
});
const upload = multer({ storage });

// === TMP storage для редактора ===
const uploadTmp = multer({ dest: 'tmp/' });
const uploadAny = multer({ dest: 'tmp/' });

// гарантуємо наявність папок
['uploads', 'tmp'].forEach(dir => {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
});

/** ----------------- ПУБЛІЧНІ ВІДЕО/БАЗОВІ ОПЕРАЦІЇ ----------------- */

// GET /api/videos — всі відео
router.get('/', async (req, res) => {
  try {
    const videos = await Video.find()
      .sort({ createdAt: -1 })
      .populate('author', 'username avatar');
    res.json(videos);
  } catch (err) {
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

// POST /api/videos/upload — завантажити готове відео
router.post('/upload', auth, upload.single('video'), async (req, res) => {
  try {
    const { description = '' } = req.body;
    const video = new Video({
      filename: req.file.filename,
      description,
      author: req.user.id
    });
    await video.save();
    res.json(video);
  } catch (err) {
    res.status(500).json({ msg: 'Помилка при завантаженні відео' });
  }
});

// POST /api/videos/:id/like — лайк/анлайк
router.post('/:id/like', auth, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return res.status(404).json({ msg: 'Video not found' });

    const userId = req.user.id;
    const i = video.likes.findIndex(id => id.toString() === userId);
    if (i === -1) video.likes.push(userId);
    else video.likes.splice(i, 1);

    await video.save();
    res.json({ likes: video.likes });
  } catch (err) {
    res.status(500).json({ msg: 'Помилка при лайкуванні' });
  }
});

// GET /api/videos/my — лише мої
router.get('/my', auth, async (req, res) => {
  try {
    const videos = await Video.find({ author: req.user.id })
      .sort({ createdAt: -1 })
      .populate('author', 'username avatar');
    res.json(videos);
  } catch (err) {
    res.status(500).json({ msg: 'Помилка при отриманні відео' });
  }
});

// POST /api/videos/:id/comment — комент
router.post('/:id/comment', auth, async (req, res) => {
  try {
    const { text = '' } = req.body;
    const video = await Video.findById(req.params.id);
    if (!video) return res.status(404).json({ msg: 'Video not found' });

    video.comments.push({ user: req.user.id, text });
    await video.save();
    res.json(video.comments);
  } catch (err) {
    res.status(500).json({ msg: 'Помилка при коментуванні' });
  }
});

// DELETE /api/videos/:id — видалити
router.delete('/:id', auth, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return res.status(404).json({ msg: 'Video not found' });
    if (video.author.toString() !== req.user.id) {
      return res.status(403).json({ msg: 'Недостатньо прав' });
    }
    await video.deleteOne();
    res.json({ msg: 'Відео видалено' });
  } catch (err) {
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

// GET /api/videos/user/:id — відео конкретного користувача
router.get('/user/:id', async (req, res) => {
  try {
    const videos = await Video.find({ author: req.params.id })
      .sort({ createdAt: -1 })
      .populate('author', 'username avatar');
    res.json(videos);
  } catch (err) {
    res.status(500).json({ msg: 'Помилка при завантаженні відео користувача' });
  }
});

/** ----------------- РЕДАКТОР (SERVER-SIDE) ----------------- */

// STEP 1: POST /api/videos/upload-temp — сирий ролик у tmp/
router.post('/upload-temp', auth, uploadTmp.single('video'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ msg: 'No video' });
    res.json({
      tempId: path.parse(req.file.filename).name,
      tmpPath: req.file.path,
      originalName: req.file.originalname
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ msg: 'Upload temp failed' });
  }
});

// STEP 2: POST /api/videos/render — обрізка/фільтри/опц.музика
router.post('/render', auth, uploadAny.single('audio'), async (req, res) => {
  try {
    const { tempId, start = 0, duration = 10, vf = '' } = req.body;
    if (!tempId) return res.status(400).json({ msg: 'tempId required' });

    const tmpFiles = fs.readdirSync('tmp').filter(f => f.startsWith(tempId));
    if (!tmpFiles.length) return res.status(404).json({ msg: 'Temp video not found' });

    const inPath = path.join('tmp', tmpFiles[0]);
    const audioPath = req.file?.path;
    const outPath = path.join('uploads', `edited_${Date.now()}.mp4`);

    const args = audioPath
      ? ['-ss', String(start), '-t', String(duration), '-i', inPath, '-i', audioPath,
         ...(vf ? ['-vf', vf] : []),
         '-filter_complex', '[0:a][1:a]amix=inputs=2:duration=shortest:dropout_transition=2',
         '-c:v', 'libx264', '-c:a', 'aac', '-shortest', outPath]
      : ['-ss', String(start), '-t', String(duration), '-i', inPath,
         ...(vf ? ['-vf', vf] : []),
         '-c:v', 'libx264', '-c:a', 'aac', outPath];

    const ff = spawn('ffmpeg', args);
    ff.stderr.on('data', d => process.stdout.write(d));

    ff.on('close', code => {
      if (audioPath) fs.rm(audioPath, { force: true }, () => {});
      if (code !== 0) return res.status(500).json({ msg: 'ffmpeg failed' });
      res.json({ renderedUrl: `/${outPath}`, renderedPath: outPath });
    });
  } catch (e) {
    console.error(e);
    res.status(500).json({ msg: 'Render failed' });
  }
});

// STEP 3: POST /api/videos/publish — зберегти відрендерене у БД
router.post('/publish', auth, async (req, res) => {
  try {
    const { renderedPath, description = '' } = req.body;
    if (!renderedPath || !fs.existsSync(renderedPath)) {
      return res.status(400).json({ msg: 'renderedPath invalid' });
    }

    const v = new Video({
      filename: path.basename(renderedPath),
      description,
      author: req.user.id
    });
    await v.save();
    res.json(v);
  } catch (e) {
    console.error(e);
    res.status(500).json({ msg: 'Publish failed' });
  }
});

/** ----------------- ОДИНКА /:id — вкінці! ----------------- */

// GET /api/videos/:id — одне відео
router.get('/:id', async (req, res) => {
  try {
    const video = await Video.findById(req.params.id)
      .populate('author', 'username avatar')
      .populate('comments.user', 'username avatar');
    if (!video) return res.status(404).json({ msg: 'Video not found' });
    res.json(video);
  } catch (err) {
    console.error('Error fetching video:', err);
    res.status(500).json({ msg: 'Помилка сервера' });
  }
});

module.exports = router;
