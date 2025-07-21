'use client';
import { useState, useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import { refreshTokenIfNeeded } from "@/utils/auth";

import InputForm from '@/components/InputForm';
import BotaoPadrao from '@/components/BotaoPadrao';

export default function CadastroUsuario() {
  const { tema } = useTheme();
  const isEscuro = tema === 'escuro';
  const router = useRouter(); 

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

  const [form, setForm] = useState({
    nameuser: '',
    email: '',
    cnpj: '',
    first_name: '',
    last_name: '',
    password: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSubmit = async (e) => {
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
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', textAlign: 'center' }}>👤 Cadastro de Usuário</h2>

      <InputForm label="Nome de Usuário" name="nameuser" value={form.nameuser} onChange={handleChange} isEscuro={isEscuro} />

      {/* Primeiro Nome e Sobrenome lado a lado */}
      <div style={{ display: 'flex', gap: '1rem' }}>
        <InputForm label="Primeiro Nome" name="first_name" value={form.first_name} onChange={handleChange} isEscuro={isEscuro} />
        <InputForm label="Sobrenome" name="last_name" value={form.last_name} onChange={handleChange} isEscuro={isEscuro} />
      </div>

      <InputForm label="E-mail" name="email" type="email" value={form.email} onChange={handleChange} isEscuro={isEscuro} />
      <InputForm label="CNPJ" name="cnpj" value={form.cnpj} onChange={handleChange} isEscuro={isEscuro} />
      <InputForm label="Senha" name="password" type="password" value={form.password} onChange={handleChange} isEscuro={isEscuro} />

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
        <BotaoPadrao label="Cancelar" onClick={() => router.back()} tipo="secundario" />
        <BotaoPadrao label="Salvar" type="submit" />
      </div>
    </form>
  );
}
