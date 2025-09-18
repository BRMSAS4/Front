'use client';
import React from 'react';


// Removido o bloco de interface TypeScript

export default function InputForm({
  label,
  name,
  value,
  onChange,
  type = 'text',
  flex,
  maxLength,
  onSearch
}) {
  return (
    <div style={{ flex: flex || 'unset' }}>
      <label
        htmlFor={name}
        style={{
          display: 'block',
          marginBottom: '0.25rem',
          fontSize: '0.875rem'
        }}
      >
        {label}
      </label>
      <div style={{ display: 'flex', alignItems: 'center' }}>
        <input
          type={type}
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          maxLength={maxLength}
          style={{
            width: '100%',
            padding: '0.5rem',
            borderRadius: '0.5rem',
            backgroundColor: '#fff',
            border: '1px solid #3f3f46',
            color: 'black'
          }}
        />
        {onSearch && (
          <button
            type="button"
            onClick={onSearch}
            style={{
              marginLeft: '8px',
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              fontSize: '18px'
            }}
          >
            🔍
          </button>
        )}
      </div>
    </div>
  );
}
