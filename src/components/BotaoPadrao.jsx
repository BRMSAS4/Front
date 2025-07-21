'use client';
import React from 'react';

export default function BotaoPadrao({ label, onClick, tipo = 'primario', type = 'button' }) {
  const estilo = {
    flex: 1,
    padding: '0.75rem',
    borderRadius: '0.5rem',
    fontWeight: 'bold',
    cursor: 'pointer',
    ...(tipo === 'primario' ? {
      backgroundColor: '#1e40af',
      color: '#fff',
      border: 'none',
    } : {
      backgroundColor: '#e5e5e5',
      border: '1px solid #ccc',
    })
  };

  return (
    <button type={type} onClick={onClick} style={estilo}>
      {label}
    </button>
  );
}
