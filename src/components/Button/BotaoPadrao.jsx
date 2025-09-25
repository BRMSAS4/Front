'use client';
import React from 'react';

export default function BotaoPadrao({ label, onClick, tipo = 'primario', type = 'button' }) {
  const estilo = {
    flex: 'none',
    padding: '0.8rem 0.6rem',
    borderRadius: '0.2rem',
    fontWeight: 'bold',
    fontSize: '0.70rem',
    cursor: 'pointer',
    ...(tipo === 'primario' ? {
      backgroundColor: '#1e40af',
      color: '#fff',
      border: 'none',
    } : tipo === 'vermelho' ? {
      backgroundColor: '#fff',
      color: '#d32f2f',
      border: '1px solid #d32f2f',
    } : tipo === 'verde' ? {
      backgroundColor: '#4caf50',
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
