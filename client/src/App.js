import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import Login from './pages/Login';
import Register from './pages/Register';
import Feed from './pages/Feed';
import Dashboard from './pages/Dashboard';
import Upload from './pages/Upload';
import UserProfile from './pages/UserProfile';
import Home from './pages/Home'; // Стартова сторінка
import VideoView from './pages/VideoView';
import VideoEditor from './pages/VideoEditor';




function App() {
  return (
    <Router>
      <Routes>
        {/* Стартова сторінка — просто вітання з кнопками */}
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Далі — доступ тільки для зареєстрованих, але бек перевіряє токен */}
        <Route path="/feed" element={<Feed />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/upload" element={<Upload />} />
        <Route path="/user/:id" element={<UserProfile />} />
        <Route path="/video/:id" element={<VideoView />} />
         <Route path="/editor" element={<VideoEditor />} />
        <Route path="/editor/:tempId" element={<VideoEditor />} />
        <Route path="/:tempId/renderedUrl" element={<VideoEditor />} />

        {/* Будь-який невідомий шлях → перенаправлення на "/" */}
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </Router>
  );
}

export default App;
