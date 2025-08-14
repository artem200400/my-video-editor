import { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const navigate = useNavigate();

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const res = await axios.post('http://localhost:5000/api/auth/login', form);
      localStorage.setItem('token', res.data.token);
      localStorage.setItem('userId', res.data.user._id); // 👈 Ось цей рядок
      alert('Успішний вхід!');
      navigate('/feed');
    } catch (err) {
      alert('Помилка: ' + (err.response?.data?.msg || 'Невідома помилка'));
    }
  };
  
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        backgroundImage: "url('/Wave.png')",
        backgroundRepeat: 'no-repeat',
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        color: 'white',
        textAlign: 'center',
        fontFamily: "'VT323', monospace",
        position: 'relative',
      }}
    >
     
      <img
        src='/arrow-left-circle.svg'
        alt="Назад"
        onClick={() => navigate('/')}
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

      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '15px',
          background: 'rgba(0, 0, 0, 0.5)',
          padding: '40px',
          borderRadius: '12px',
        }}
      >
        <h2 style={{ fontSize: '32px' }}>Вхід</h2>

        <input
          placeholder="Email"
          value={form.email}
          onChange={e => setForm({ ...form, email: e.target.value })}
          style={{ padding: '10px', fontSize: '18px' }}
        />

        <input
          type="password"
          placeholder="Пароль"
          value={form.password}
          onChange={e => setForm({ ...form, password: e.target.value })}
          style={{ padding: '10px', fontSize: '18px' }}
        />

        <button
          type="submit"
          style={{
            padding: '10px',
            fontSize: '20px',
            background: '#6c63ff',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
          }}
        >
          Увійти
        </button>
      </form>
    </div>
  );
}
