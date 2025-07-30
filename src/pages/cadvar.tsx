'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import { refreshTokenIfNeeded } from '@/utils/auth';

interface FormData {
  codigo_barra: string;
  multiplicador: string;
  empresa: string;
  filial: string;
  produto: string;
}

export default function CadastroVariacao() {
  const { tema } = useTheme();
  const isEscuro = tema === 'escuro';

  const router = useRouter();

  const [form, setForm] = useState<FormData>({
    codigo_barra: '',
    multiplicador: '',
    empresa: '',
    filial: '',
    produto: '',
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
    const { name, value, type, checked } = e.target;
    setForm((prevForm) => ({
      ...prevForm,
      [name]: type === 'checkbox' ? String(checked) : value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log('Dados do produto:', form);

    try {
      const token = localStorage.getItem('accessToken');

      const response = await fetch('http://159.65.242.223:8003/api/v1/variacao/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Variação do Produto cadastrada com sucesso!');
        console.log('Resposta da API:', data);
      } else {
        alert(`❌ Erro ao cadastrar Variação: ${data.message || 'Verifique os dados.'}`);
        console.log('Resposta da API:', data);
      }
    } catch (error) {
      console.error('Erro na requisição:', error);
      alert('❌ Erro ao cadastrar Variação. Tente novamente.');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        width: '100%',
      }}
    >
      <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
        Cadastro de Variação
      </h1>

      {[
        { label: 'Código', name: 'codigo_barra', type: 'text' },
        { label: 'Multiplicador', name: 'multiplicador', type: 'number' },
        { label: 'Empresa', name: 'empresa', type: 'number' },
        { label: 'Filial', name: 'filial', type: 'number' },
        { label: 'Produto', name: 'produto', type: 'number' },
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
              backgroundColor: isEscuro ? '#1a1a1a' : '#ffffff',
              border: '1px solid #3f3f46',
              outline: 'none',
              color: isEscuro ? 'white' : 'black',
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
        Cadastrar Produto
      </button>
    </form>
  );
}
