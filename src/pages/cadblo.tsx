'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from "@/utils/auth";

import InputForm from '@/components/InputForm';
import CheckboxForm from '@/components/CheckboxForm';
import BotaoPadrao from '@/components/BotaoPadrao';

interface BloqueioForm {
  empresa: string;
  filial: string;
  codigo: string;
  descricao: string;
  ativo: boolean;
}

export default function CadastroBloqueioProduto() {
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

  const [form, setForm] = useState<BloqueioForm>({
    empresa: '',
    filial: '',
    codigo: '',
    descricao: '',
    ativo: true
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log('Dados do bloqueio:', form);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('http://159.65.242.223:8003/api/v1/bloqueio/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });
      const data = await response.json();
      if (response.ok) {
        alert('✅ Bloqueio efetuado com sucesso!');
        console.log('Resposta da API:', data);
      } else {
        alert(`❌ Erro ao bloquear: ${data.message || 'Verifique os dados.'}`);
        console.log('Erro da API:', data);
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('❌ Erro ao efetuar bloqueio. Tente novamente.');
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem', textAlign: 'center' }}>
        🛑 Bloqueio de Endereço
      </h1>

      <InputForm label="Empresa" name="empresa" value={form.empresa} onChange={handleChange} isEscuro={isEscuro} type="number" flex={undefined} maxLength={undefined} />
      <InputForm label="Filial" name="filial" value={form.filial} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
      <InputForm label="Código" name="codigo" value={form.codigo} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
      <InputForm label="Descrição" name="descricao" value={form.descricao} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />

      <CheckboxForm label="Ativo" name="ativo" checked={form.ativo} onChange={handleChange} />

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
        <BotaoPadrao label="Efetivar Bloqueio" type="submit" onClick={undefined} />
      </div>
    </form>
  );
}