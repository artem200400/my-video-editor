import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';

export default function VideoView() {
  const { id } = useParams();
  const navigate = useNavigate();
  const token = localStorage.getItem('token');

  const [user, setUser] = useState(null);      // поточний залогінений
  const [video, setVideo] = useState(null);    // поточне відео
  const [active, setActive] = useState(false); // показувати шторку коментарів

  // завантажуємо і користувача, і відео
  useEffect(() => {
    const run = async () => {
      try {
        const [meRes, vRes] = await Promise.all([
          axios.get('http://localhost:5000/api/auth/me', { headers: { Authorization: token }}),
          axios.get(`http://localhost:5000/api/videos/${id}`),
        ]);
        setUser(meRes.data);
        setVideo(vRes.data);
      } catch (e) {
        console.error(e);
        if (!token) navigate('/login');
      }
    };
    run();
  }, [id, token, navigate]);

  const myId = useMemo(() => user && (user._id || user.id), [user]);

  const isLikedByMe = useMemo(() => {
    if (!video || !myId) return false;
    return (video.likes || []).some(l =>
      typeof l === 'string' ? l === myId : (l && (l._id || l.id) === myId)
    );
  }, [video, myId]);

  const toggleLike = async () => {
    if (!video) return;
    // оптимістичне оновлення
    setVideo(prev => {
      if (!prev) return prev;
      const liked = isLikedByMe;
      const nextLikes = liked
        ? (prev.likes || []).filter(l => (typeof l === 'string' ? l !== myId : (l._id || l.id) !== myId))
        : [ ...(prev.likes || []), myId ];
      return { ...prev, likes: nextLikes };
    });
    try {
      await axios.post(`http://localhost:5000/api/videos/${id}/like`, {}, {
        headers: { Authorization: token },
      });
    } catch (e) {
      // у разі помилки перезавантажимо відео з сервера
      const vRes = await axios.get(`http://localhost:5000/api/videos/${id}`);
      setVideo(vRes.data);
    }
  };

  const handleComment = async (text) => {
    if (!text?.trim()) return;
    try {
      await axios.post(`http://localhost:5000/api/videos/${id}/comment`, { text }, {
        headers: { Authorization: token },
      });
      const vRes = await axios.get(`http://localhost:5000/api/videos/${id}`);
      setVideo(vRes.data);
    } catch (e) {
      console.error('Помилка коментаря', e);
    }
  };

  if (!video) return <div style={{ color: '#fff', padding: 20 }}>Завантаження...</div>;

  return (
    <div
      style={{
        height: '100vh',
        width: '100%',
        position: 'relative',
        backgroundImage: "url('/Wave.png')",
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: '#fff',
      }}
    >
      {/* 🔙 Назад у верхньому лівому */}
      <img
        src="/arrow-left-circle.svg"
        alt="Назад"
        onClick={() => navigate(-1)}   // повернення назад (або navigate('/dashboard'))
        style={{
          width: 40,
          height: 40,
          cursor: 'pointer',
          borderRadius: '50%',
          border: '1px solid #ccc',
          position: 'absolute',
          top: 16,
          left: 16,
          zIndex: 5,
          background: 'rgba(0,0,0,.2)'
        }}
      />

      {/* Автор зверху (опційно) */}
      {video.author && (
        <div
          onClick={() => navigate(`/user/${video.author._id}`)}
          style={{
            position: 'absolute',
            top: 16,
            left: 70,
            display: 'flex',
            alignItems: 'center',
            gap: 10,
            cursor: 'pointer',
            zIndex: 5,
            textShadow: '0 1px 2px rgba(0,0,0,.5)'
          }}
        >
          <img
            src={video.author.avatar ? `http://localhost:5000${video.author.avatar}` : 'https://cdn-icons-png.flaticon.com/512/1077/1077012.png'}
            alt="author"
            width="34"
            height="34"
            style={{ borderRadius: '50%' }}
          />
          <strong>{video.author.username}</strong>
        </div>
      )}

      {/* Відео фул-екран */}
      <div style={{
        position: 'absolute',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: 16,
      }}>
        <video
          src={`http://localhost:5000/uploads/${video.filename}`}
          autoPlay
          muted
          loop
          playsInline
          style={{
            width: '100%',
            height: '65%',
            objectFit: 'cover',
            borderRadius: 12
          }}
        />
      </div>

      {/* Колонка дій справа по центру */}
      <div
        style={{
          position: 'absolute',
          right: 20,
          top: '50%',
          transform: 'translateY(-50%)',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 14,
          zIndex: 3,
          color: '#fff',
          textShadow: '0 1px 2px rgba(0,0,0,.5)',
        }}
      >
        {/* Лайк */}
        <button
          onClick={toggleLike}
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
          {isLikedByMe ? (
            <i className="fa-solid fa-heart" style={{ color: 'red', fontSize: 36 }} />
          ) : (
            <i className="fa-regular fa-heart" style={{ fontSize: 36 }} />
          )}
          <span style={{ fontSize: 11, marginTop: 4, opacity: .9 }}>
            {video.likes?.length || 0}
          </span>
        </button>

        {/* Коментарі */}
        <button
          onClick={() => setActive(true)}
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
          aria-label="comments"
        >
          <i className="fa-regular fa-comment" style={{ fontSize: 36 }} />
          <span style={{ fontSize: 11, marginTop: 4, opacity: .9 }}>
            {video.comments?.length || 0}
          </span>
        </button>
      </div>

      {/* Опис під низом (опційно) */}
      {video.description && (
        <div
          style={{
            position: 'absolute',
            left: 16,
            right: 90,
            bottom: 16,
            zIndex: 3,
            textAlign: 'left',
            textShadow: '0 1px 2px rgba(0,0,0,.5)'
          }}
        >
          <p style={{ margin: 0 }}>{video.description}</p>
        </div>
      )}

      {/* Шторка коментарів знизу */}
      <div
        style={{
          position: 'fixed',
          bottom: active ? 0 : '-100%',
          left: 0,
          width: '100%',
          height: '65%',
          backgroundColor: '#111',
          color: '#fff',
          padding: 16,
          borderTopLeftRadius: 16,
          borderTopRightRadius: 16,
          transition: 'bottom 0.3s ease-in-out',
          zIndex: 1000,
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <button
          onClick={() => setActive(false)}
          style={{
            background: 'transparent',
            color: '#fff',
            border: 'none',
            fontSize: 20,
            cursor: 'pointer',
            alignSelf: 'flex-end',
            padding: 6,
                marginRight: 25,
          }}
          aria-label="close comments"
        >
          ✖
        </button>

        {/* список коментарів */}
        <div
          style={{
            flex: 1,
            overflowY: 'auto',
            padding: '8px 10px',
            textAlign: 'left',
            borderRadius: 10,
            fontSize: 14,
            lineHeight: 1.4,
            color: '#fff',
          }}
        >
          {(video.comments || []).map((comment, i) => (
            <p
              key={i}
              style={{
                margin: '0 0 10px 0',
                paddingBottom: 8,
                borderBottom: '1px solid rgba(255,255,255,.08)',
                whiteSpace: 'pre-wrap',
                wordBreak: 'break-word',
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

        {/* поле вводу ліворуч внизу */}
        <div style={{ width: '100%', display: 'flex', gap: 8, alignItems: 'center' }}>
          <input
            type="text"
            placeholder="Додати коментар"
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                handleComment(e.target.value);
                e.target.value = '';
              }
            }}
            style={{
              flex: 1,
              padding: '10px 12px',
              borderRadius: 8,
              border: '1px solid #2a2a2a',
              outline: 'none',
              margin: 0,
              textAlign: 'left',
              color: '#fff',
              background: '#1a1a1a',
            }}
          />
        </div>
      </div>
    </div>
  );
}
