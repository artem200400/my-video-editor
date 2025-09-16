const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const authRoutes = require('./routes/auth');
const avatarRoutes = require('./routes/avatar');
const postRoutes = require('./routes/posts');
const videoRoutes = require('./routes/videos');
const userRoutes = require('./routes/user');

const app = express();
app.use(cors());
app.use(express.json());


// статичні файли
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));
app.use('/avatars', express.static(path.join(__dirname, 'public/avatars')));
app.use('/tmp', express.static(path.join(__dirname, 'tmp'))); // опційно

// маршрути
app.use('/api/auth', authRoutes);
app.use('/api/user', avatarRoutes);  // аватар-роути
app.use('/api/user', userRoutes);    // профіль-роути (якщо інші)
app.use('/api/posts', postRoutes);
app.use('/api/videos', videoRoutes); // ⬅️ наші відео (раз!)

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log('✅ MongoDB connected'))
  .catch(err => console.error(err));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on port ${PORT}`));
app.get('/health', (_,res)=>res.send('ok'))
