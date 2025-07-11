'use client';
import { useState, useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import { refreshTokenIfNeeded } from "@/utils/auth";

export default function CadastroProduto() {
  const { tema } = useTheme();
  const isEscuro = tema === 'escuro';

  const router = useRouter(); 

  // ✅ Verifica o token na primeira renderização
  useEffect(() => {
      const validarToken = async () => {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        alert("Sessão expirada. Faça login novamente.");
        router.push('/'); // redireciona para o login
      }
    };

    validarToken();
  }, [router]);//teste token 


  const [form, setForm] = useState({
    codigo: '',
    empresa: '',
    filial: '',
    descricao: '',
    unidade_medida: '',
    peso_bruto: '',
    peso_liquido: '',
    altura: '',
    largura: '',
    comprimento: '',
    ativo: true
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Dados do produto:', form);
  try {
      const token = localStorage.getItem('accessToken');

      const response = await fetch('http://159.65.242.223:8003/api/v1/produto/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Produto cadastrada com sucesso!');
        console.log('Resposta da API:', data);
      } else {
        alert(`❌ Erro ao cadastrar Produto: ${data.message || 'Verifique os dados.'}`);
        console.log('Resposta da API:', data);
      }
    } catch (error) {
      console.error('Erro na requisição:', error);
      alert('❌ Erro ao cadastrar Produto. Tente novamente.' );
     
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        width: '100%'
      }}
    >
      <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
        Cadastro de Produto
      </h1>

      {[
        { label: 'Código', name: 'codigo' },
        { label: 'Empresa', name: 'empresa', type: 'number' },
        { label: 'Filial', name: 'filial', type: 'number' },
        { label: 'Descrição', name: 'descricao' },
        { label: 'Unidade de Medida', name: 'unidade_medida' },
        { label: 'Peso Bruto (kg)', name: 'peso_bruto', type: 'number' },
        { label: 'Peso Líquido (kg)', name: 'peso_liquido', type: 'number' },
        { label: 'Altura (cm)', name: 'altura', type: 'number' },
        { label: 'Largura (cm)', name: 'largura', type: 'number' },
        { label: 'Comprimento (cm)', name: 'comprimento', type: 'number' }
      ].map(({ label, name, type = 'text' }) => (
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
            value={form[name]}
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

      <label
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.5rem',
          fontSize: '0.875rem'
        }}
      >
        <input
          type="checkbox"
          name="ativo"
          checked={form.ativo}
          onChange={handleChange}
        />
        Ativo
      </label>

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
          marginTop: '1rem'
        }}
      >
        Cadastrar Produto
      </button>
    </form>
  );
}
