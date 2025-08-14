import { useEffect, useState } from 'react';
import axios from 'axios';
import VideoModal from '../components/VideoModal';

export default function MyVideos() {
  const [videos, setVideos] = useState([]);
  const [selectedVideo, setSelectedVideo] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    if (!token) return;

    axios
      .get('http://localhost:5000/my-videos', {
        headers: { Authorization: token },
      })
      .then((res) => setVideos(res.data))
      .catch((err) => console.error('Помилка отримання відео:', err));
  }, []);

  return (
    
    <div style={{ padding: '20px' }}>
      <h2 style={{ marginBottom: '20px' }}>🎞 Мої відео</h2>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
          gap: '12px',
        }}
      >
        {videos.map((video) => (
          <div
            key={video._id}
            onClick={() => setSelectedVideo(video)}
            style={{
              position: 'relative',
              cursor: 'pointer',
              borderRadius: '8px',
              overflow: 'hidden',
              background: '#000',
            }}
          >
            <video
              src={`http://localhost:5000/uploads/${video.filename}`}
              preload="metadata"
              muted
              loop
              playsInline
              controls={false}
              onContextMenu={(e) => e.preventDefault()}
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                pointerEvents: 'none',
                display: 'block',
              }}
            />
            <div
              style={{
                position: 'absolute',
                bottom: 0,
                left: 0,
                width: '100%',
                background: 'rgba(0, 0, 0, 0.5)',
                color: '#fff',
                fontSize: '13px',
                padding: '5px',
                boxSizing: 'border-box',
              }}
            >
              {video.description || 'Без опису'}
            </div>
          </div>
        ))}
      </div>

      {selectedVideo && (
        <VideoModal
          video={selectedVideo}
          onClose={() => setSelectedVideo(null)}
        />
      )}
    </div>
  );
}
