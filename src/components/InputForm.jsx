'use client';
import React from 'react';

export default function InputForm({ label, name, value, onChange, type = 'text', isEscuro }) {
  return (
    <div style={{ flex: 1 }}>
      <label htmlFor={name} style={{ display: 'flex', flexDirection: 'column' }}>
        {label}
      </label>
      <input
        type={type}
        id={name}
        name={name}
        value={value}
        onChange={onChange}
        style={{
          padding: '0.75rem',
          borderRadius: '0.5rem',
          border: '1px solid #ccc',
          backgroundColor: isEscuro ? '#333' : '#fff',
          color: isEscuro ? '#fff' : '#000',
          width: '100%'
        }}
        required
      />
    </div>
  );
}
