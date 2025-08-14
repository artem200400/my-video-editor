import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function UserProfile() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [videos, setVideos] = useState([]);
  const navigate = useNavigate();

  useEffect(() => {
    const fetch = async () => {
      try {
        const userRes = await axios.get(`http://localhost:5000/api/user/${id}`);
        const videoRes = await axios.get(`http://localhost:5000/api/videos/user/${id}`);
        setUser(userRes.data);
        setVideos(videoRes.data);
      } catch (err) {
        console.error('❌ Помилка:', err);
      }
    };
    fetch();
  }, [id]);

  if (!user) return <p>Завантаження...</p>;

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
          width: '40px',
          height: '40px',
          cursor: 'pointer',
          borderRadius: '50%',
          border: '1px solid #ccc',
          position: 'absolute',
          top: '20px',
          left: '20px',
        }}
      />

 
      <div style={{ display: 'flex', alignItems: 'center', gap: '20px', marginTop: '50px' }}>
        <img
          src={user.avatar ? `http://localhost:5000${user.avatar}` : 'https://cdn-icons-png.flaticon.com/512/1077/1077012.png'}
          alt="avatar"
          width="80"
          height="80"
          style={{ borderRadius: '50%' }}
        />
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
    gap: '10px',
    marginTop: '50px',
  }}
>
  {videos.map(video => (
    <div key={video._id} style={{ position: 'relative' }}>
      {/* Контейнер з фіксованим aspect ratio */}
      <div
        style={{
          position: 'relative',
          width: '100%',
          aspectRatio: '16 / 9', // або 9/16, якщо хочеш вертикальні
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

      <p style={{ margin: '5px 0' }}>
        ❤️ {video.likes?.length || 0} лайків
      </p>
      <p style={{ margin: '0 0 5px' }}>
        💬 {video.comments?.length || 0} коментарів
      </p>
    </div>
  ))}
</div>

      </div>
      </div>
  );
}
