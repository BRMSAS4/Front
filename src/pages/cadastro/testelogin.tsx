import React, { useState } from 'react';

export default function TesteLogin() {
  const [email, setEmail] = useState('');

  const handleConfirm = () => {
    alert(`Email enviado: ${email}`);
    // Aqui você pode adicionar a lógica real de login/autenticação
  };

  return (
    <div style={{
      height: '100vh',
      background: 'radial-gradient(circle at bottom left, #1152f8, #000000)',
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      color: '#fff',
      fontFamily: 'Arial, sans-serif',
    }}>
      <div style={{
        backgroundColor: 'rgba(0, 0, 0, 0.8)',
        padding: '2rem',
        borderRadius: '8px',
        width: '320px',
        textAlign: 'center',
        boxShadow: '0 0 15px rgba(0,0,0,0.5)',
      }}>
        {/* Logo simplificado (circulos) */}
        <div style={{ marginBottom: '1rem' }}>
          <svg width="64" height="64" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <ellipse cx="32" cy="32" rx="20" ry="10" stroke="#ccc" strokeWidth="4"/>
            <ellipse cx="32" cy="32" rx="20" ry="10" stroke="#ccc" strokeWidth="4" transform="rotate(45 32 32)"/>
          </svg>
        </div>

        <h2 style={{ marginBottom: '1.5rem', fontWeight: 'normal' }}>Sing in</h2>

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          style={{
            width: '100%',
            padding: '0.5rem',
            marginBottom: '1rem',
            borderRadius: '4px',
            border: 'none',
            outline: 'none',
            fontSize: '1rem',
          }}
        />

        <button
          onClick={handleConfirm}
          disabled={!email}
          style={{
            width: '100%',
            padding: '0.75rem',
            borderRadius: '6px',
            border: 'none',
            backgroundColor: '#555',
            color: '#ccc',
            cursor: email ? 'pointer' : 'not-allowed',
            fontSize: '1rem',
          }}
        >
          Confirm
        </button>
      </div>
    </div>
  );
}
