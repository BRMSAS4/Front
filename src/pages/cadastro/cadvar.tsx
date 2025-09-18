'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import { refreshTokenIfNeeded } from '@/services/auth';
import { apiClient } from '@/services/api/apiClient';

interface FormData {
  codigo_barra: string;
  multiplicador: string;
  empresa: string;
  filial: string;
  produto: string;
}

export default function CadastroVariacao() {
  const { tema } = useTheme();
  //const isEscuro = tema === 'escuro';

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

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const dadosParaEnvio = {form}
    const resultado = await apiClient.post('/varicao/', dadosParaEnvio);

    if (resultado.success) {
      alert('✅ Fornecedor cadastrada com sucesso!');
      console.log('Resposta da API:', resultado.data);
    } else {
      alert(`❌ Erro ao cadastrar Fornecedor: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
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
        Cadastrar Produto
      </button>
    </form>
  );
}
