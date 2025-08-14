import React from 'react';
import { Link } from 'react-router-dom';

export default function Home() {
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
      }}
    >
      <h1
        style={{
          fontSize: '72px',
          color: '#FFD900',
          textShadow: `
            5px 5px 0 #000,
            -5px -5px 0 #000,
            5px -5px 0 #000,
            -5px 5px 0 #000,
            0 0 20px rgba(255, 0, 0, 0.8),
            0 0 40px rgba(255, 0, 0, 0.6)
          `,
          letterSpacing: '2px',
          marginBottom: '60px',
          textTransform: 'uppercase',
          fontFamily: "'Sprite Graffiti', sans-serif",
        }}
      >
        SHOKZ
      </h1>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
        <Link
          to="/register"
          style={{
            padding: '12px 30px',
            border: '2px solid #00f0ff',
            color: '#00f0ff',
            fontSize: '25px',
            fontFamily: "'VT323', monospace",
            textDecoration: 'none',
            borderRadius: '10px',
            textShadow: '0 0 5px #00f0ff, 0 0 10px #00f0ff',
            transition: 'all 0.3s ease',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.backgroundColor = '#00f0ff';
            e.currentTarget.style.color = '#000';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = '#00f0ff';
          }}
        >
          Реєстрація
        </Link>

        <Link
          to="/login"
          style={{
            padding: '12px 30px',
            border: '2px solid #00f0ff',
            color: '#00f0ff',
            fontSize: '25px',
            fontFamily: "'VT323', monospace",
            textDecoration: 'none',
            borderRadius: '10px',
            textShadow: '0 0 5px #00f0ff, 0 0 10px #00f0ff',
            transition: 'all 0.3s ease',
          }}
          onMouseEnter={e => {
            e.currentTarget.style.backgroundColor = '#00f0ff';
            e.currentTarget.style.color = '#000';
          }}
          onMouseLeave={e => {
            e.currentTarget.style.backgroundColor = 'transparent';
            e.currentTarget.style.color = '#00f0ff';
          }}
        >
          Вхід
        </Link>
      </div>
    </div>
  );
}
