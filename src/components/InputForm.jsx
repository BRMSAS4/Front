'use client';
import React from 'react';

export default function InputForm({ label, name, value, onChange, isEscuro, type = 'text', flex, maxLength }) {
  return (
    <div style={{ flex: flex || 'unset' }}>
      <label htmlFor={name} style={{ display: 'block', marginBottom: '0.25rem', fontSize: '0.875rem' }}>
        {label}
      </label>
      <input
        type={type}
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        maxLength={maxLength} // ✅ agora reconhece a prop corretamente
        style={{
          width: '100%',
          padding: '0.5rem',
          borderRadius: '0.5rem',
          backgroundColor: isEscuro ? '#1a1a1a' : '#fff',
          border: '1px solid #3f3f46',
          color: isEscuro ? 'white' : 'black',
        }}
      />
    </div>
  );
}
