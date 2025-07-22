'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from "@/utils/auth";

import InputForm from '@/components/InputForm';
import BotaoPadrao from '@/components/BotaoPadrao';

export default function CadastroTransportadora() {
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
    empresa: '',
    filial: '',
    razao_social: '',
    nome_fantasia: '',
    codigo: '',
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
    console.log('Dados da transportadora:', form);
  try {
      const token = localStorage.getItem('accessToken');

      const response = await fetch('http://159.65.242.223:8003/api/v1/transportadora/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

            const data = await response.json();

      if (response.ok) {
        alert('✅ Transportadora cadastrada com sucesso!');
        console.log('Resposta da API:', data);
      } else {
        alert(`❌ Erro ao cadastrar Transportadora: ${data.message || 'Verifique os dados.'}`);
        console.log('Resposta da API:', data);
      }
    } catch (error) {
      console.error('Erro na requisição:', error);
      alert('❌ Erro ao cadastrar Filial. Tente novamente.' );
     
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', textAlign: 'center' }}>Cadastro de Transportadora</h2>
 
      {/* Primeiro Nome e Sobrenome lado a lado */}
      <div style={{ display: 'flex', gap: '1rem' }}>
        <InputForm label="Empresa" name="empresa" value={form.empresa} onChange={handleChange} isEscuro={isEscuro} />
        <InputForm label="Filial" name="filial" value={form.filial} onChange={handleChange} isEscuro={isEscuro} />
        <InputForm label="CNPJ" name="cnpj" value={form.cnpj} onChange={handleChange} isEscuro={isEscuro} />
      </div>
 
      <div style={{ display: 'flex', gap: '1rem' }}>
        <InputForm label="Razao Social" name="razao_social" type="email" value={form.razao_social} onChange={handleChange} isEscuro={isEscuro} />
        <InputForm label="Nome Fantasia" name="nome_fantasia" value={form.nome_fantasia} onChange={handleChange} isEscuro={isEscuro} />
      </div>
 
        <InputForm label="Código" name="codigo" value={form.nome_fantasia} onChange={handleChange} isEscuro={isEscuro} />
 
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
        <BotaoPadrao label="Cancelar" onClick={() => router.back()} tipo="secundario" />
        <BotaoPadrao label="Salvar" type="submit" />
      </div>
    </form>
  );
}