import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

export default function Feed() {
  const [videos, setVideos] = useState([]);
  const [user, setUser] = useState(null);
  const [activeVideo, setActiveVideo] = useState(null); // id відео, для якого відкрито коменти

  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const openComments = (videoId) => setActiveVideo(videoId);
  const closeComments = () => setActiveVideo(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [videoRes, userRes] = await Promise.all([
          axios.get('http://localhost:5000/api/videos'),
          axios.get('http://localhost:5000/api/auth/me', {
            headers: { Authorization: token },
          }),
        ]);
        setVideos(videoRes.data);
        setUser(userRes.data);
      } catch (err) {
        console.error('Помилка завантаження даних:', err);
        navigate('/login');
      }
    };
    fetchData();
  }, [token, navigate]);

  const handleComment = async (videoId, text) => {
    if (!text?.trim()) return;
    try {
      await axios.post(
        `http://localhost:5000/api/videos/${videoId}/comment`,
        { text },
        { headers: { Authorization: token } }
      );
      const res = await axios.get('http://localhost:5000/api/videos');
      setVideos(res.data);
    } catch (err) {
      console.error('Помилка при коментуванні:', err);
    }
  };

  // чи лайкнув я це відео
  const isLikedByMe = (video) => {
    if (!user) return false;
    const myId = user._id || user.id;
    return (video.likes || []).some((l) => {
      if (typeof l === 'string') return l === myId;
      if (l && typeof l === 'object') return (l._id || l.id) === myId;
      return false;
    });
  };

  // перемикач лайка (оптимістичне оновлення)
  const toggleLike = async (videoId) => {
    setVideos((prev) =>
      prev.map((v) => {
        if (v._id !== videoId) return v;
        const liked = isLikedByMe(v);
        const myId = (user && (user._id || user.id)) || 'me';
        const nextLikes = liked
          ? (v.likes || []).filter((l) =>
              typeof l === 'string' ? l !== myId : (l._id || l.id) !== myId
            )
          : [...(v.likes || []), myId];
        return { ...v, likes: nextLikes };
      })
    );

    try {
      await axios.post(
        `http://localhost:5000/api/videos/${videoId}/like`,
        {},
        { headers: { Authorization: token } }
      );
    } catch (err) {
      console.error('Помилка при лайкуванні:', err);
      const res = await axios.get('http://localhost:5000/api/videos');
      setVideos(res.data);
    }
  };

  return (
    <div
      style={{
        backgroundImage: "url('/Wave.png')",
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: 'white',
        textAlign: 'center',
      }}
    >
      {/* аватарка зверху праворуч */}
      <div style={{ position: 'absolute', top: 10, right: 10, zIndex: 10 }}>
        {user && (
          <img
            src={
              user.avatar
                ? `http://localhost:5000${user.avatar}`
                : 'https://cdn-icons-png.flaticon.com/512/1077/1077012.png'
            }
            alt="avatar"
            width="40"
            height="40"
            style={{ borderRadius: '50%', cursor: 'pointer' }}
            onClick={() => navigate('/dashboard')}
          />
        )}
      </div>

      {/* вертикальний фід з прокруткою по екрану */}
      <div style={{ height: '100vh', overflowY: 'scroll', scrollSnapType: 'y mandatory' }}>
        {videos.map((video) => (
          <div
            key={video._id}
            style={{
              height: '100vh',
              scrollSnapAlign: 'start',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'center',
              alignItems: 'center',
              padding: 20,
              boxSizing: 'border-box',
              position: 'relative', // щоб оверлей кріпився до цього блоку
            }}
          >
            {/* автор відео */}
            {video.author && (
              <div
                style={{ display: 'flex', alignItems: 'center', marginBottom: 10, cursor: 'pointer' }}
                onClick={() => navigate(`/user/${video.author._id}`)}
              >
                <img
                  src={
                    video.author.avatar
                      ? `http://localhost:5000${video.author.avatar}`
                      : 'https://cdn-icons-png.flaticon.com/512/1077/1077012.png'
                  }
                  alt="author-avatar"
                  width="40"
                  height="40"
                  style={{ borderRadius: '50%', marginRight: 10 }}
                />
                <strong>{video.author.username}</strong>
              </div>
            )}

            {/* саме відео */}
            <video
              src={`http://localhost:5000/uploads/${video.filename}`}
              autoPlay
              muted
              loop
              playsInline
              style={{ height: '70%', width: '100%', objectFit: 'cover', borderRadius: 12 }}
            />

            {/* ОВЕРЛЕЙ панель дій справа по центру */}
            <div
              style={{
                position: 'absolute',
                right: 25,
                top: '55%',
                transform: 'translateY(-50%)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: 14,
                zIndex: 3,
                color: 'white',
                textShadow: '0 1px 2px rgba(0,0,0,.5)',
              }}
            >
              {/* Лайк */}
              <button
                onClick={() => toggleLike(video._id)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0,
                  color: 'inherit',
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                }}
                aria-label="like"
              >
                {isLikedByMe(video) ? (
                  <i className="fa-solid fa-heart" style={{ color: 'red', fontSize: 40 }} />
                ) : (
                  <i className="fa-regular fa-heart" style={{ fontSize: 40}} />
                )}
                <span style={{ fontSize: 12, marginTop: 4 }}>
                  {video.likes?.length || 0}
                </span>
              </button>

              {/* Коментарі */}
              <i
                className="fa-regular fa-comment"
                style={{ cursor: 'pointer', fontSize: 40  }}
                onClick={() => openComments(video._id)}
              />
            </div>

            {/* опис під відео */}
            <p style={{ margin: '10px 0' }}>{video.description}</p>
          </div>
        ))}
      </div>

    
      <div
        style={{
          position: 'fixed',
          bottom: activeVideo ? 0 : '-100%',
          left: 0,
          width: '100%',
          height: '65%',
          backgroundColor: '#111',
          color: '#fff',
          padding: 20,
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          transition: 'bottom 0.3s ease-in-out',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <button
          onClick={closeComments}
          style={{
            background: 'transparent',
            color: '#fff',
            border: 'none',
            fontSize: 20,
            cursor: 'pointer',
            alignSelf: 'flex-end',
            marginRight: 25,
          }}
        >
          ✖
        </button>

        {/* список коментарів */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: 10,
            textAlign: 'left',
            marginTop: 20,
            borderRadius: 10,
            fontSize: 14,
            lineHeight: 1.4,
            color: '#fff',
          }}
        >
          {videos
            .find((v) => v._id === activeVideo)
            ?.comments?.map((comment, i) => (
              <p
                key={i}
                style={{
                  marginBottom: 8,
                  borderBottom: '1px solid rgba(255,255,255,.1)',
                  paddingBottom: 6,
                  marginRight: 10,
                  marginLeft: 10,
                    whiteSpace: 'pre-wrap',   // зберігає переноси
  wordBreak: 'break-word',  // ламає дуже довгі слова/посилання
  overflowWrap: 'anywhere', 
                }}
              >
                <strong style={{ color: '#ff4b5c' }}>
                  {comment.user?.username || 'Користувач'}:
                </strong>{' '}
                {comment.text}
              </p>
            ))}
        </div>

        {/* інпут зліва внизу */}
        <div
          style={{
            width: '100%',
            display: 'flex',
            justifyContent: 'flex-start',
            gap: 8,
            
          }}
        >
          <input
            type="text"
            placeholder="Додати коментар"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && activeVideo) {
                handleComment(activeVideo, e.target.value);
                e.target.value = '';
              }
            }}
            style={{
              flex: 1,
              padding: 8,
              borderRadius: 5,
              border: '1px solid #ccc',
              outline: 'none',
              display: 'block',
              margin: 0, // зовнішній відступ інпута = 0 (притиснутий ліворуч)
              textAlign: 'left',
              color: '#000',
             
            }}
          />
        </div>
      </div>
    </div>
  );
}
