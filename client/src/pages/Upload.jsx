import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Upload() {
  const [file, setFile] = useState(null);
  const [description, setDescription] = useState('');
  const inputRef = useRef();
  const navigate = useNavigate();

  // Автоматично відкриваємо вибір файлу
  useEffect(() => {
    const timeout = setTimeout(() => {
      inputRef.current?.click();
    }, 200);
    return () => clearTimeout(timeout);
  }, []);

  const handleFileSelect = (e) => {
    const selected = e.target.files[0];
    if (selected) setFile(selected);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem('token');
    if (!token) return alert('Ви не авторизовані');

    const formData = new FormData();
    formData.append('video', file);
    formData.append('description', description);

    try {
      await axios.post('http://localhost:5000/api/videos/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: token,
        },
      });
      alert('🎉 Відео завантажено!');
      navigate('/dashboard');
    } catch (err) {
      alert('❌ Помилка: ' + (err.response?.data?.msg || err.message));
    }
  };

// Upload.jsx (додай цю кнопку та хендлер поруч із "Викласти")
const handleToEditor = async () => {
  if (!file) return alert('Спочатку вибери відео');
  const token = localStorage.getItem('token');
  if (!token) return navigate('/login');

  try {
    const fd = new FormData();
    fd.append('video', file);

    const res = await axios.post(
      'http://localhost:5000/api/videos/upload-temp',
      fd,
      { headers: { Authorization: token } }
    );

    const { tempId } = res.data;
    // збережемо про всяк випадок (щоб пережити F5)
    localStorage.setItem('tmpId', tempId);

    const previewUrl = URL.createObjectURL(file);
    // Переходимо ТУДИ, де редактор чекає tempId в URL
    navigate(`/editor/${tempId}`, { state: { previewUrl, tempId } });
  } catch (e) {
    console.error(e);
    alert('Не вдалось завантажити тимчасове відео');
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
      }}
    >
      <div style={{ padding: '20px', position: 'relative', minHeight: '100vh' }}>
        {/* Назад */}
        <img
          src='/arrow-left-circle.svg'
          alt="Назад"
          onClick={() => navigate('/dashboard')}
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

        <input
          type="file"
          accept="video/*"
          ref={inputRef}
          onChange={handleFileSelect}
          style={{ display: 'none' }}
        />

        {file && (
          <>
            <video
              src={URL.createObjectURL(file)}
              controls
              style={{
                width: '100%',
                maxHeight: '60vh',
                borderRadius: '12px',
                marginBottom: '20px',
                objectFit: 'cover',
                marginTop: '70px',
              }}
            />

            <form
              onSubmit={handleSubmit}
              style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}
            >
              <input
                type="text"
                placeholder="Опис відео..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                style={{
                  padding: '10px',
                  fontSize: '16px',
                  borderRadius: '8px',
                  border: '1px solid #ccc',
                }}
              />

              <button
                type="submit"
                style={{
                  padding: '12px',
                  fontSize: '18px',
                  background: '#6c63ff',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                }}
              >
                📤 Викласти
              </button>

              <button
                type="button"
                onClick={handleToEditor}
                style={{
                  padding: '12px',
                  fontSize: '18px',
                  background: '#333',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                }}
              >
                ✂️ Редагувати перед публікацією
              </button>
            </form>
          </>
        )}
      </div>
    </div>
  );
}
