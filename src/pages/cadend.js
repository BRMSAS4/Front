'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from "@/utils/auth";
import Head from 'next/head';
import InputForm from '@/components/InputForm';
import CheckboxForm from '@/components/CheckboxForm';
import BotaoPadrao from '@/components/BotaoPadrao';

export default function CadastroEndereco() {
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
    empresa: '',
    filial: '',
    armazem: '',
    tipo_endereco: '',
    tipo_bloqueio: '',
    codigo: '',
    capacidade_max: '',
    capacidade_min: '',
    bloco: '',
    nivel: '',
    rua: '',
    tipo: '',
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
    const token = localStorage.getItem('accessToken');

    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    try {
      const urls = [
        'http://159.65.242.223:8003/api/v1/endereco/',
        'http://159.65.242.223:8003/api/v1/endereco/bloco/',
        'http://159.65.242.223:8003/api/v1/endereco/bloqueio/',
        'http://159.65.242.223:8003/api/v1/endereco/nivel/rua/',
        'http://159.65.242.223:8003/api/v1/endereco/rua',
        'http://159.65.242.223:8003/api/v1/endereco/tipo'
      ];

      for (const url of urls) {
        await fetch(url, {
          method: 'POST',
          headers,
          body: JSON.stringify({ ...form })
        });
      }

      alert('✅ Endereço cadastrado com sucesso!');
    } catch (error) {
      console.error('Erro na requisição:', error);
      alert('❌ Erro ao cadastrar. Verifique os dados e tente novamente.');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        height: '100dvh',
        padding: '2rem',
        backgroundColor: isEscuro ? '#000000' : '#ffffff',
        color: isEscuro ? '#f0f0f0' : '#1a1a1a',
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto',
        gap: '1.5rem'
      }}
    >
      <h1 style={{
        fontSize: '1.5rem',
        fontWeight: 'bold',
        textAlign: 'center'
      }}>
        🏢 Cadastro de Endereço
      </h1>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <InputForm label="Empresa" name="empresa" value={form.empresa} onChange={handleChange} isEscuro={isEscuro} />
        <InputForm label="Filial" name="filial" value={form.filial} onChange={handleChange} isEscuro={isEscuro} />
        <InputForm label="Armazém" name="armazem" value={form.armazem} onChange={handleChange} isEscuro={isEscuro} />
      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <InputForm label="Tipo de Endereço" name="tipo_endereco" value={form.tipo_endereco} onChange={handleChange} isEscuro={isEscuro} />
        <InputForm label="Tipo de Bloqueio" name="tipo_bloqueio" value={form.tipo_bloqueio} onChange={handleChange} isEscuro={isEscuro} />
        <InputForm label="Código" name="codigo" value={form.codigo} onChange={handleChange} isEscuro={isEscuro} />
      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <InputForm label="Capacidade Máxima" name="capacidade_max" value={form.capacidade_max} onChange={handleChange} isEscuro={isEscuro} />
        <InputForm label="Capacidade Mínima" name="capacidade_min" value={form.capacidade_min} onChange={handleChange} isEscuro={isEscuro} />
        <InputForm label="Bloco" name="bloco" value={form.bloco} onChange={handleChange} isEscuro={isEscuro} />
      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <InputForm label="Nível" name="nivel" value={form.nivel} onChange={handleChange} isEscuro={isEscuro} />
        <InputForm label="Rua" name="rua" value={form.rua} onChange={handleChange} isEscuro={isEscuro} />
        <InputForm label="Tipo" name="tipo" value={form.tipo} onChange={handleChange} isEscuro={isEscuro} />
      </div>

      <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
        <BotaoPadrao label="Cadastrar Endereço" type="submit" />
      </div>
    </form>
  );
}
