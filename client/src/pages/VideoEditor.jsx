// src/pages/VideoEditor.jsx
import { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import FrameStrip from '../components/FrameStrip'; // ⬅ додали

const FILTERS = [
  { id: 'none',    label: 'Без фільтра',   css: '',                 vf: '' },
  { id: 'bw',      label: 'Чорно-білий',   css: 'grayscale(1)',     vf: 'hue=s=0' },
  { id: 'contrast',label: 'Насиченість+',  css: 'contrast(1.2) saturate(1.2)', vf: 'eq=contrast=1.2:saturation=1.2' },
  { id: 'vignette',label: 'Віньєтка',      css: '',                 vf: 'vignette' },
  { id: 'blur',    label: 'Різкість-',     css: 'blur(1px)',        vf: 'boxblur=2:1' },
];

export default function VideoEditor() {

  const { tempId } = useParams();

  const { state } = useLocation(); // { previewUrl }
  const navigate = useNavigate();

  const token = localStorage.getItem('token');
  const videoRef = useRef(null);
  const rafRef = useRef(null);

  const [previewUrl, setPreviewUrl] = useState(state?.previewUrl || '');
  const [renderedPath, setRenderedPath] = useState('');
  
  const hasRendered = !!renderedPath;

  const [duration, setDuration] = useState(0);
  const [start, setStart] = useState(0);
  const [end, setEnd] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);

  const [filterId, setFilterId] = useState('none');
  const filterCss = useMemo(() => FILTERS.find(f => f.id === filterId)?.css || '', [filterId]);
  const filterVf  = useMemo(() => FILTERS.find(f => f.id === filterId)?.vf  || '', [filterId]);

  const [description, setDescription] = useState('');

  useEffect(() => {
    if (!state?.previewUrl) {
      // navigate('/upload');
    }
  }, [state, navigate]);

  const handleLoadedMetadata = () => {
    const v = videoRef.current;
    if (!v) return;
    const d = v.duration || 0;
    setDuration(d);
    setStart(0);
    setEnd(d);
    v.currentTime = 0;
  };

  const tick = () => {
    const v = videoRef.current;
    if (!v) return;
    if (v.currentTime >= end) {
      v.pause();
      v.currentTime = start;
      setIsPlaying(false);
      rafRef.current && cancelAnimationFrame(rafRef.current);
      return;
    }
    rafRef.current = requestAnimationFrame(tick);
  };

  const handlePlayPause = () => {
    const v = videoRef.current;
    if (!v) return;
    if (isPlaying) {
      v.pause();
      setIsPlaying(false);
      rafRef.current && cancelAnimationFrame(rafRef.current);
    } else {
      if (v.currentTime < start || v.currentTime > end) v.currentTime = start;
      v.play();
      setIsPlaying(true);
      rafRef.current = requestAnimationFrame(tick);
    }
  };

  const handleRender = async () => {
    try {
      if (!tempId) return alert('tempId відсутній');
      const fd = new FormData();
      fd.append('tempId', tempId);
      fd.append('start', start.toFixed(2));
      fd.append('duration', Math.max(end - start, 0.05).toFixed(2));
      fd.append('vf', filterVf);

      const res = await axios.post('http://localhost:5000/api/videos/render', fd, {
        headers: { Authorization: token }
      });
      const { renderedUrl, renderedPath } = res.data;
      setRenderedPath(renderedPath);
      setPreviewUrl(`http://localhost:5000${renderedUrl}`);
      

      setIsPlaying(false);
      const v = videoRef.current;
      if (v) { v.pause(); v.currentTime = 0; }
      alert('Рендер готовий ✅');
    } catch (e) {
      console.error(e);
      alert('Не вдалось відрендерити відео');
    }
  };

  const handlePublish = async () => {
    try {
      if (!renderedPath) return alert('Спочатку відрендери відео');
      await axios.post('http://localhost:5000/api/videos/publish', {
        renderedPath, description
      }, { headers: { Authorization: token } });
      alert('Опубліковано! 🎉');
      navigate('/dashboard');
    } catch (e) {
      console.error(e);
      alert('Не вдалось опублікувати');
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundImage: "url('/Wave.png')",
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: '#fff',
        display: 'flex',
        justifyContent: 'center'
      }}
    >
      <div style={{ width: 360, padding: 16 }}>
        {/* top bar */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
          <button
            onClick={() => navigate(-1)}
            style={{ width: 40, height: 40, borderRadius: '50%', border: '1px solid #444', background: '#00000066', color: '#fff', cursor: 'pointer' }}
            title="Назад"
          >←</button>

          <button
            onClick={hasRendered ? handlePublish : handleRender}
            style={{ width: 44, height: 44, borderRadius: '50%', background: '#ff2d55', color: '#fff', border: 'none', cursor: 'pointer', fontSize: 20 }}
            title={hasRendered ? 'Опублікувати' : 'Рендер'}
          >
            {hasRendered ? '✓' : '→'}
          </button>
        </div>

        {/* PREVIEW */}
        <div
          style={{
            position: 'relative',
            background: '#0d0d0d',
            borderRadius: 14,
            height: 420,
            overflow: 'hidden',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 12
          }}
        >
          {previewUrl ? (
            <video
              ref={videoRef}
              src={previewUrl}
              onLoadedMetadata={handleLoadedMetadata}
              style={{ width: '100%', height: '100%', objectFit: 'cover', filter: filterCss }}
              playsInline muted controls={false} loop={false}
            />
          ) : (
            <span style={{ opacity: .7, fontSize: 13 }}>нема превʼю</span>
          )}

          <button
            onClick={handlePlayPause}
            style={{ position: 'absolute', bottom: 12, left: 12, background: '#00000080', border: '1px solid #333', color: '#fff', borderRadius: 999, padding: '6px 12px', cursor: 'pointer' }}
          >
            {isPlaying ? 'Пауза' : '▶︎ Play'}
          </button>

          <div
            style={{ position: 'absolute', bottom: 12, right: 12, background: '#00000080', border: '1px solid #333', borderRadius: 999, padding: '4px 10px', fontSize: 12 }}
          >
            {videoRef.current ? videoRef.current.currentTime.toFixed(2) : '0.00'} / {end.toFixed(2)}с
          </div>
        </div>

        {/* ⬇ ТУТ – НОВА КАДРОВКА */}
        <div style={{ marginBottom: 12 }}>
          <FrameStrip
            src={previewUrl}
            fpsPreview={2}
            height={64}
            onChange={({ start: s, end: e }) => {
              setStart(s);
              setEnd(e);
              // при зміні початку стрибнемо превʼю до цієї точки
              const v = videoRef.current;
              if (v) v.currentTime = s;
            }}
          />
        </div>

        {/* фільтри */}
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', marginBottom: 12 }}>
          {FILTERS.map(f => (
            <button
              key={f.id}
              onClick={() => setFilterId(f.id)}
              style={{
                padding: '8px 10px',
                borderRadius: 10,
                border: '1px solid ' + (filterId === f.id ? '#6c63ff' : '#333'),
                background: filterId === f.id ? '#6c63ff33' : '#0d0d0d',
                color: '#fff',
                cursor: 'pointer',
                fontSize: 12
              }}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* опис + дії */}
        <div style={{ display: 'grid', gap: 8 }}>
          <input
            placeholder="Опис до відео…"
            value={description}
            onChange={e => setDescription(e.target.value)}
            style={{ width: '100%', padding: '10px 12px', borderRadius: 10, border: '1px solid #2a2a2a', background: '#0f0f0f', color: '#fff', outline: 'none' }}
          />

          {!hasRendered ? (
            <button onClick={handleRender} style={{ padding: '12px 14px', background: '#6c63ff', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer' }}>
              ⚙️ Відрендерити
            </button>
          ) : (
            <button onClick={handlePublish} style={{ padding: '12px 14px', background: '#ff2d55', color: '#fff', border: 'none', borderRadius: 10, cursor: 'pointer' }}>
              🚀 Опублікувати
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
