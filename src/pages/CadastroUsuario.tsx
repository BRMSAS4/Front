'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import { refreshTokenIfNeeded } from '@/utils/auth';

import InputForm from '@/components/InputForm';
import BotaoPadrao from '@/components/BotaoPadrao';
import CheckboxForm from '@/components/CheckboxForm';

interface UsuarioForm {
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

  const [form, setForm] = useState<UsuarioForm>({
    nameuser: '',
    email: '',
    cnpj: '',
    first_name: '',
    last_name: '',
    password: '',
    adm: '',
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
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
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
        flex={undefined} maxLength={undefined} isEscuro={undefined}      />

      {/* Primeiro Nome e Sobrenome lado a lado */}
      <div style={{ display: 'flex', gap: '1rem' }}>
        <InputForm
          label="Primeiro Nome"
          name="first_name"
          value={form.first_name}
          onChange={handleChange}
          flex={undefined} maxLength={undefined} isEscuro={undefined}      />
        <InputForm
          label="Sobrenome"
          name="last_name"
          value={form.last_name}
          onChange={handleChange}
          flex={undefined} maxLength={undefined} isEscuro={undefined}      />
      </div>

      <InputForm
        label="E-mail"
        name="email"
        type="email"
        value={form.email}
        onChange={handleChange}
        flex={undefined} maxLength={undefined} isEscuro={undefined}      />
      <InputForm
        label="CNPJ"
        name="cnpj"
        value={form.cnpj}
        onChange={handleChange}
        flex={undefined} maxLength={undefined} isEscuro={undefined}      />
      <InputForm
        label="Senha"
        name="password"
        type="password"
        value={form.password}
        onChange={handleChange}
        flex={undefined} maxLength={undefined} isEscuro={undefined}      />

      <CheckboxForm 
        label="ADM" 
        name="adm" 
        checked={undefined}
        onChange={undefined}>  {/* Checkbox para ADM */}
      </CheckboxForm>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
        <BotaoPadrao label="Cancelar" onClick={() => router.back()} tipo="secundario" />
        <BotaoPadrao label="Salvar" type="submit" onClick={undefined} />
      </div>

        <button onClick={() => router.push('/cadgpperf')}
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
