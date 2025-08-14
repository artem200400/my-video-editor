import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';


export default function Dashboard() {
  const [user, setUser] = useState(null);
  const [videos, setVideos] = useState([]);
  const [expandedComments, setExpandedComments] = useState(null); // 🔽 ID відео з відкритими коментарями
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  useEffect(() => {
    if (!token) return navigate('/login');

    const fetchUser = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/auth/me', {
          headers: { Authorization: token }
        });
        setUser(res.data);
      } catch (err) {
        console.error('Помилка отримання користувача', err);
      }
    };

    const fetchVideos = async () => {
      try {
        const res = await axios.get('http://localhost:5000/api/videos/my', {
          headers: { Authorization: token }
        });
        setVideos(res.data);
      } catch (err) {
        console.error('Помилка отримання відео', err);
      }
    };

    fetchUser();
    fetchVideos();
  }, [navigate, token]);

  const handleAvatarChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('avatar', file);

    try {
      await axios.post('http://localhost:5000/api/user/upload-avatar', formData, {
        headers: { Authorization: token, 'Content-Type': 'multipart/form-data' },
      });
      const refreshed = await axios.get('http://localhost:5000/api/auth/me', {
        headers: { Authorization: token }
      });
      setUser(refreshed.data);
    } catch (err) {
      console.error('❌ Помилка при оновленні аватарки:', err);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Ви впевнені, що хочете видалити це відео?')) return;

    try {
      await axios.delete(`http://localhost:5000/api/videos/${id}`, {
        headers: { Authorization: token }
      });
      setVideos(videos.filter(v => v._id !== id));
    } catch (err) {
      console.error('❌ Помилка при видаленні відео:', err);
    }
  };

  const toggleComments = (videoId) => {
    setExpandedComments(prev => (prev === videoId ? null : videoId));
  };

  if (!user) return <p>Завантаження...</p>;
const handleOpenVideo = (id) => {
  navigate(`/video/${id}`);
};
  return (
          <div
      style={{
     
        minHeight: '100vh',
        backgroundImage: "url('/Wave.png')",
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: 'white',
       
      }}
>
    <div style={{ padding: '20px', position: 'relative' }}>
      {/* 🔙 Іконка назад */}
      <img
        src='/arrow-left-circle.svg'
        alt="Назад"
        onClick={() => navigate('/Feed')}
        style={{
          width: '46px',
          height: '46px',
          cursor: 'pointer',
          borderRadius: '50%',
          border: '1px solid #ccc',
          position: 'absolute',
          top: '20px',
          left: '20px',
        }}
      />
<button
  onClick={() => navigate('/upload')}
  style={{
    position: 'fixed',
    top: '20px',
    right: '20px',
    padding: '10px',
    backgroundColor: '#6c63ff',
    border: 'none',
    borderRadius: '50%',
    cursor: 'pointer',
   
  }}
>
  <img src="/video-add-fill.svg" alt="upload" width="24" height="24" />
</button>



      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginTop: '80px'  }}>
        <div>
          <img
            src={
              user.avatar
                ? `http://localhost:5000${user.avatar}?t=${Date.now()}`
                : 'https://cdn-icons-png.flaticon.com/512/1077/1077012.png'
            }
            alt="avatar"
            width="77"
            height="77"
            style={{ borderRadius: '50%', cursor: 'pointer' }}
            onClick={() => document.getElementById('avatarInput').click()}
          />
          <input
            id="avatarInput"
            type="file"
            accept="image/*"
            style={{ display: 'none' }}
            onChange={handleAvatarChange}
          />
        </div>

        <div>
          <h2>{user.username}</h2>
          <div style={{ display: 'flex', gap: '15px' }}>
            <span><b>{videos.length}</b> постів</span>
            <span><b>{user.followers?.length || 0}</b> підписників</span>
            <span><b>{user.following?.length || 0}</b> підписок</span>
          </div>
        </div>
      </div>

<div
  style={{
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
    gap: '10px'
  }}
        >
          
{videos.map(video => (
  <div
    key={video._id}
    onClick={() => handleOpenVideo(video._id)} // 👈 натискаємо на превʼю
    style={{
      position: 'relative',
      cursor: 'pointer' // щоб було видно, що елемент клікабельний
    }}
  >
    {/* Превʼю з фіксованим співвідношенням сторін */}
    <div
      style={{
        position: 'relative',
        width: '100%',
        aspectRatio: '16 / 9', // або height: 180px
        borderRadius: 8,
        overflow: 'hidden',
        background: '#000'
      }}
    >
      <video
        src={`http://localhost:5000/uploads/${video.filename}`}
        muted
        playsInline
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover'
        }}
      />
    </div>
  

   
      {expandedComments === video._id && (
        <div
          style={{
            background: '#f2f2f2',
            padding: '10px',
            borderRadius: '5px',
            maxHeight: '150px',
            overflowY: 'auto',
            color: '#000'
          }}
        >
          {video.comments?.length > 0 ? (
            video.comments.map((comment, i) => (
              <p key={i}>
                <strong>{comment.user?.username || 'Користувач'}:</strong> {comment.text}
              </p>
            ))
          ) : (
            <p>Немає коментарів</p>
          )}
        </div>
      )}

      <button
        onClick={() => handleDelete(video._id)}
        style={{
          position: 'absolute',
          top: 5,
          right: 5,
          background: 'red',
          color: 'white',
          border: 'none',
          borderRadius: '5px',
          cursor: 'pointer',
          padding: '2px 6px'
        }}
      >
        🗑
      </button>
     
    </div>
  ))}
</div>

      </div>
      </div>
      
  );
}
