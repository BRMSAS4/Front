'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from '@/services/auth';;
import { useRouter } from 'next/router';

interface FormData {
  empresa: string;
  filial: string;
}

export default function CadastroUz() {
  const { tema } = useTheme();
  //const isEscuro = tema === 'escuro';
  const router = useRouter();
  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});

  const [form, setForm] = useState<FormData>({
    empresa: '',
    filial: '',
  });

  useEffect(() => {
    const validarToken = async () => {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        alert('Sessão expirada. Faça login novamente.');
        router.push('/');
      }
    };

    validarToken();
  }, [router]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, maxLength } = e.target;
    setForm((prevForm) => ({
      ...prevForm,
      [name]: value,
    }));

  
    setLimiteAtingido(prev => ({
      ...prev,
      [name]: maxLength !== -1 && value.length >= maxLength,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    console.log('Dados do usuário:', form);
    try {
      const token = localStorage.getItem('accessToken');

      const response = await fetch('http://159.65.242.223:8003/api/v1/unitizador/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Usuário cadastrado com sucesso!');
        console.log('Resposta da API:', data);
      } else {
        alert(`❌ Erro ao cadastrar Usuário: ${data.message || 'Verifique os dados.'}`);
        console.log('Resposta da API:', data);
      }
    } catch (error) {
      console.error('Erro na requisição:', error);
      alert('❌ Erro ao cadastrar Usuário. Tente novamente.');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        width: '100',
      }}
    >
      <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
        Cadastro de Uz
      </h1>

      {[
        { label: 'Empresa', name: 'empresa', type: 'text' },
        { label: 'Filial', name: 'filial', type: 'text' },
      ].map(({ label, name, type }) => (
        <div key={name}>
          <label
            htmlFor={name}
            style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}
          >
            {label}
          </label>
          <input
            type={type}
            id={name}
            name={name}
            value={form[name as keyof FormData]}
            onChange={handleChange}
            style={{
              width: '100%',
              padding: '0.5rem 1rem',
              borderRadius: '0.5rem',
              backgroundColor: '#ffffff',
              border: '1px solid #3f3f46',
              outline: 'none',
              color: 'white',
            }}
            required
          />
        </div>
      ))}

      <button
        type="submit"
        style={{
          backgroundColor: '#1e40af',
          color: 'white',
          padding: '0.75rem',
          border: 'none',
          borderRadius: '0.5rem',
          cursor: 'pointer',
          fontWeight: 'bold',
          marginTop: '1rem',
        }}
      >
        Cadastrar Uz
      </button>
    </form>
  );
}
