'use client';
import React from 'react';


// Removido o bloco de interface TypeScript

export default function InputForm({
  label,
  name,
  value,
  placeholder,
  onChange,
  type = 'text',
  flex,
  maxLength,
  style,
  estiloColunas,
  onSearch,
}) {
  return (
    <div style={{ flex: flex || 'unset' }}>
      <label
        htmlFor={name}
        style={{
          display: 'block',
          marginBottom: '0.2rem', // Reduzido o espaçamento inferior do label
          fontSize: '0.75rem' // Reduzido o tamanho da fonte do label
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
            padding: '0.6rem', // Restaurado o padding interno original
            borderRadius: '0.5rem', // Restaurado o border-radius original
            backgroundColor: '#fff',
            border: '1px solid #3f3f46',
            fontSize: '1rem', // Restaurado o tamanho da fonte original
            color: 'black'
          }}
        />
        {onSearch && (
          <button
            type="button"
            onClick={onSearch}
            style={{
              marginLeft: '6px', // Reduzido o espaçamento entre o botão e o campo
              background: 'transparent',
              border: 'none',
              cursor: 'pointer',
              fontSize: '16px' // Reduzido o tamanho da fonte do botão
            }}
          >
            🔍
          </button>
        )}
      </div>
    </div>
  );
}
