'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from '@/services/auth';

import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import CheckboxForm from '@/components/Form/CheckboxForm';

interface BloqueioForm {
  empresa: string;
  filial: string;
  codigo: string;
  rua: string;
  descricao: string;
  ativo: boolean;
}

export default function CadastroBloqueioProduto() {
  const { tema } = useTheme();
  //const isEscuro = tema === 'escuro';
  const router = useRouter();
  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});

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
    rua:'',
    ativo: true
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked , maxLength} = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    setLimiteAtingido(prev => ({
      ...prev,
      [name]: maxLength !== -1 && value.length >= maxLength,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log('Dados do bloqueio:', form);
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('http://159.65.242.223:8003/api/v1/endereco-bloqueio/', {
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
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem', textAlign: 'center' }}>
        🛑 Bloqueio de Endereço
      </h1>

      <InputForm label="Empresa" name="empresa" value={form.empresa} onChange={handleChange}  type="number" flex={undefined} maxLength={2} />
      {limites['empresa'] && (
        <p style={{ color: 'red', fontSize: 12 }}>
          Limite de 2 caracteres atingido!
        </p>
      )}
      <InputForm label="Filial" name="filial" value={form.filial} onChange={handleChange}  flex={undefined} maxLength={4} />
       {limites['filial'] && (
        <p style={{ color: 'red', fontSize: 12 }}>
          Limite de 4 caracteres atingido!
        </p>
      )}
      <InputForm label="Código" name="codigo" value={form.codigo} onChange={handleChange}  flex={undefined} maxLength={3} />
      {limites['codigo'] && (
        <p style={{ color: 'red', fontSize: 12 }}>
          Limite de 3 caracteres atingido!
        </p>
      )}
      <InputForm label="Rua" name="rua" value={form.rua} onChange={handleChange}  flex={undefined} maxLength={4} />
      {limites['rua'] && (
        <p style={{ color: 'red', fontSize: 12 }}>
          Limite de 3 caracteres atingido!
        </p>
      )}
      <InputForm label="Descrição" name="descricao" value={form.descricao} onChange={handleChange}  flex={undefined} maxLength={20} />
      {limites['descricao'] && (
        <p style={{ color: 'red', fontSize: 12 }}>
          Limite de 20 caracteres atingido!
        </p>
      )}      
      <CheckboxForm label="Ativo" name="ativo" checked={form.ativo} onChange={handleChange} />

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
        <BotaoPadrao label="Efetivar Bloqueio" type="submit" onClick={undefined} />
      </div>
    </form>
  );
}