'use client';
import { useState, useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from "@/utils/auth";
import { useRouter } from 'next/navigation';

export default function CadastroFilial() {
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
    empresa: '',
    codigo: '',
    razao_social: '',
    nome_fantasia: '',
    cnpj: '',
    cep: '',
    estado: '',
    cidade: '',
    bairro: '',
    endereco: '',
    numero: '',
    complemento: '',
    ativo: true,
    is_active: true,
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
    console.log('Dados da Filial:', form);
    try {
      const token = localStorage.getItem('accessToken');

      const response = await fetch('http://159.65.242.223:8003/api/v1/filial/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Filial cadastrada com sucesso!');
        console.log('Resposta da API:', data);
      } else {
        alert(`❌ Erro ao cadastrar Filial: ${data.message || 'Verifique os dados.'}`);
        console.log('Resposta da API:', data);
      }
    } catch (error) {
      console.error('Erro na requisição:', error);
      alert('❌ Erro ao cadastrar Filial. Tente novamente.' );
     
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}
    >
      <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
        Cadastro de Filial
      </h1>

      {[
        { label: 'Empresa', name: 'empresa', type: 'number' },
        { label: 'Código', name: 'codigo' },
        { label: 'Razão Social', name: 'razao_social' },
        { label: 'Nome Fantasia', name: 'nome_fantasia' },
        { label: 'CNPJ', name: 'cnpj' },
        { label: 'CEP', name: 'cep' },
        { label: 'Estado', name: 'estado' },
        { label: 'Cidade', name: 'cidade' },
        { label: 'Bairro', name: 'bairro' },
        { label: 'Endereço', name: 'endereco' },
        { label: 'Número', name: 'numero' },
        { label: 'Complemento', name: 'complemento' }
        //{ label: 'Data de Criação', name: 'data_insert', type: 'datetime-local' },
        //{ label: 'Data de Atualização', name: 'data_update', type: 'datetime-local' }
      ].map(({ label, name, type = 'text' }) => (
        <div key={name}>
          <label htmlFor={name} style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>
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

      <div style={{ display: 'flex', gap: '1rem' }}>
        {[
        ].map(({ label, name }) => (
          <label
            key={name}
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              fontSize: '0.875rem'
            }}
          >
            <input
              type="checkbox"
              name={name}
              checked={form[name]}
              onChange={handleChange}
            />
            {label}
          </label>
        ))}
      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <label
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            fontSize: '0.875rem',
          }}
        >
          <input
            type="checkbox"
            name="is_active"
            checked={!!form.is_active}//garante que está bol
            onChange={handleChange}
          />
          Ativo
        </label>
      </div>   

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
        Cadastrar Filial
      </button>
    </form>
  );
}
