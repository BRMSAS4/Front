'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import { refreshTokenIfNeeded } from '@/services/auth';

import InputForm from '@/components/Form/InputForm';  
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import CheckboxForm from '@/components/Form/CheckboxForm';

interface UsuarioForm {
  empresa: string;
  filial: string;
  // Campos adicionais para cadastro de usuário
  nameuser: string;
  email: string;
  cnpj: string;
  first_name: string;
  last_name: string;
  password: string;
}

export default function CadastroUsuario() {
  const { tema } = useTheme();
  {/*const isEscuro = tema === 'escuro';*/}
  const router = useRouter();
  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});


  const [form, setForm] = useState<UsuarioForm>({
    empresa: '',
    filial: '',
    // Inicializando os campos adicionais
    nameuser: '',
    email: '',
    cnpj: '',
    first_name: '',
    last_name: '',
    password: '',
  });

  useEffect(() => {
    const validarToken = async () => {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        alert("Sessão expirada. Faça login novamente.");
        router.push('/');
      }
    };
    validarToken();
  }, [router]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, maxLength } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: value,
    }));

    setLimiteAtingido(prev => ({
      ...prev,
      [name]: maxLength !== -1 && value.length >= maxLength,
    }));
  };


  const handleSubmit = async (e: FormEvent) => {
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
        alert('✅ Usuário cadastrado com sucesso!');
        console.log('Resposta da API:', data);
      } else {
        alert(`❌ Erro ao cadastrar: ${data.message || 'Verifique os dados.'}`);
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
      style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
    >
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', textAlign: 'center' }}>
        👤 Cadastro de Usuário
      </h2>

      <InputForm
        label="Nome de Usuário"
        name="nameuser"
        value={form.nameuser}
        onChange={handleChange}
        maxLength={128}
        flex={undefined}
      />
      {limites['nameuser'] && (
        <p style={{ color: 'red', fontSize: 12 }}>
          Limite de 128 caracteres atingido!
        </p>
      )}

      {/* Primeiro Nome e Sobrenome lado a lado */}
      <div style={{ display: 'flex', gap: '1rem' }}>
        <div style={{ flex: 1 }}>
          <InputForm
            label="Primeiro Nome"
            name="first_name"
            value={form.first_name}
            onChange={handleChange}
            maxLength={32}
            flex={undefined}
          />
          {limites['first_name'] && (
            <p style={{ color: 'red', fontSize: 12 }}>
              Limite de 32 caracteres atingido!
            </p>
          )}
        </div>

        <div style={{ flex: 1 }}>
          <InputForm
            label="Sobrenome"
            name="last_name"
            value={form.last_name}
            onChange={handleChange}
            maxLength={32}
            flex={undefined}
          />
          {limites['last_name'] && (
            <p style={{ color: 'red', fontSize: 12 }}>
              Limite de 32 caracteres atingido!
            </p>
          )}
        </div>
      </div>

      <InputForm
        label="E-mail"
        name="email"
        type="email"
        value={form.email}
        onChange={handleChange}
        maxLength={128}
        flex={undefined}
      />
      {limites['email'] && (
        <p style={{ color: 'red', fontSize: 12 }}>
          Limite de 128 caracteres atingido!
        </p>
      )}

      <InputForm
        label="CNPJ"
        name="cnpj"
        value={form.cnpj}
        onChange={handleChange}
        maxLength={14}
        flex={undefined}
      />
      {limites['cnpj'] && (
        <p style={{ color: 'red', fontSize: 12 }}>
          Limite de 14 caracteres atingido!
        </p>
      )}

      <InputForm
        label="Senha"
        name="password"
        type="password"
        value={form.password}
        onChange={handleChange}
        flex={undefined}
        maxLength="128"
        // Não tem maxLength definido, então sem aviso
      />

      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '1rem',
          marginTop: '2rem',
        }}
      >
        <BotaoPadrao
          label="Cancelar"
          onClick={() => router.back()}
          tipo="secundario"
        />
        <BotaoPadrao label="Salvar" type="submit" onClick={() => {}} />
      </div>

      <button
        onClick={() => router.push('/cadgpperf')}
        type="submit"
        style={{
          backgroundColor: '#ea3c3c',
          color: '#fff',
          padding: '0.75rem',
          borderRadius: '0.5rem',
          border: 'none',
          fontWeight: 'bold',
          cursor: 'pointer',
        }}
      >
        Perfilamento
      </button>
    </form>
  );
}