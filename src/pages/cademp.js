'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import InputMask from 'react-input-mask';
import { refreshTokenIfNeeded } from "@/utils/auth";

export default function CadastroEmpresa() {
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
    cnpj: '',
    codigo: '',
    razao_social: '',
    nome_fantasia: '',
    cep: '',
    estado: '',
    cidade: '',
    bairro: '',
    endereco: '',
    numero: '',
    complemento: '',
    is_active: true, // 
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('accessToken');

      const response = await fetch('http://159.65.242.223:8003/api/v1/empresa/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Empresa cadastrada com sucesso!');
        console.log('Resposta da API:', data);
      } else {
        alert(`❌ Erro ao cadastrar empresa: ${data.message || 'Verifique os dados.'}`);
        console.log('Resposta da API:', data);
      }
    } catch (error) {
      console.error('Erro na requisição:', error);
      alert('❌ Erro ao cadastrar empresa. Tente novamente.' );
     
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
      <h1
        style={{
          fontSize: '1.5rem',
          fontWeight: 'bold',
          marginBottom: '1rem',
        }}
      >
        Cadastro de Empresa
      </h1>

      {[
        { label: 'CNPJ', name: 'cnpj', maxLength: 14 },
        { label: 'Código da empresa', name: 'codigo', maxLength: 2  },
        { label: 'Razão Social', name: 'razao_social', maxLength: 20 },
        { label: 'Nome Fantasia', name: 'nome_fantasia', maxLength: 20 },
        { label: 'CEP', name: 'cep', maxLength: 8 },
        { label: 'Estado', name: 'estado', maxLength: 2 },
        { label: 'Cidade', name: 'cidade', maxLength: 20 },
        { label: 'Bairro', name: 'bairro', maxLength: 20 },
        { label: 'Endereço', name: 'endereco', maxLength: 20 },
        { label: 'Número', name: 'numero', maxLength: 10 },
        { label: 'Complemento', name: 'complemento', maxLength: 20 },
      ].map(({ label, name, type = 'text' }) => (
        <div key={name}>
          <label
            htmlFor={name}
            style={{
              display: 'block',
              fontSize: '0.875rem',
              marginBottom: '0.25rem',
             
            }}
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
              backgroundColor: isEscuro ? '#1a1a1a' : '#fff',
              border: '1px solid #3f3f46',
              outline: 'none',
              color: isEscuro ? 'white' : 'black',
              
            }}
            required
          />
        </div>
      ))}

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
          marginTop: '1rem',
        }}
      >
        Cadastrar Empresa
      </button>
    </form>
  );
}
