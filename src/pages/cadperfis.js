'use client';
import { useState, useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import { refreshTokenIfNeeded } from "@/utils/auth";


export default function CadastroPerfis() {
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
    ativo: true,
    empresa: '',
    filial: '',
    perfil_acesso:'',
    nameuser: ''
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit =  async (e) => {
    e.preventDefault();
    console.log('📥 Dados do usuário:', form);
      try {
      const token = localStorage.getItem('accessToken');

      const response = await fetch('http://159.65.242.223:8003/api/v1/accounts/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Perfis cadastrado com sucesso!');
        console.log('Resposta da API:', data);
      } else {
        alert(`❌ Erro ao cadastrar Perfis: ${data.message || 'Verifique os dados.'}`);
        console.log('Resposta da API:', data);
      }
    } catch (error) {
      console.error('Erro na requisição:', error);
      alert('❌ Erro ao cadastrar Filial. Tente novamente.' );
     
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
        👤 Cadastro de Perfis
      </h1>

      {[
        { label: 'Empresa', name: 'empresa', type: 'integer' },
        { label: 'Filial', name: 'filial', type: 'integer' },
        { label: 'Perfil Acesso', name: 'perfil_acesso', type: 'integer' },
        { label: 'Usuario', name: 'nameuser', type: 'integer' },
    ].map(({ label, name, type = 'text' }) => (
        <div key={name}>
          <label htmlFor={name} style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}>{label}</label>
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
          //{ label: 'ADM', name: 'is_superuser' },
          { label: 'Ativo', name: 'is_active' }
        ].map(({ label, name }) => (
          <label key={name} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.875rem' }}>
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

      <button type="submit" style={{
        backgroundColor: '#1e40af',
        color: 'white',
        padding: '0.75rem',
        border: 'none',
        borderRadius: '0.5rem',
        cursor: 'pointer',
        fontWeight: 'bold',
        marginTop: '1rem'
      }}>
        Cadastrar Perfis
      </button>
    </form>
  );
}
