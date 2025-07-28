'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from '@/utils/auth';

import InputForm from '@/components/InputForm';
import CheckboxForm from '@/components/CheckboxForm';
import BotaoPadrao from '@/components/BotaoPadrao';

interface FormularioArmazem {
  empresa: string;
  filial: string;
  codigo: string;
  descricao: string;
  ativo: boolean;
}

export default function CadastroArmazem() {
  const { tema } = useTheme();
  const isEscuro = tema === 'escuro';
  const router = useRouter();

  const [form, setForm] = useState<FormularioArmazem>({
    empresa: '',
    filial: '',
    codigo: '',
    descricao: '',
    ativo: true,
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
    const { name, value, type, checked } = e.target;
    setForm((prevForm) => ({
      ...prevForm,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    console.log('Dados do armazém:', form);

    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('http://159.65.242.223:8003/api/v1/armazem/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Armazém cadastrado com sucesso!');
        console.log('Resposta da API:', data);
      } else {
        alert(`❌ Erro ao cadastrar: ${data.message || 'Verifique os dados.'}`);
        console.log('Resposta da API:', data);
      }
    } catch (error) {
      console.error('Erro na requisição:', error);
      alert('❌ Erro ao cadastrar Armazém. Tente novamente.');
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
          textAlign: 'center',
        }}
      >
        📦 Cadastro de Armazém
      </h1>

      <InputForm
        label="Empresa"
        name="empresa"
        value={form.empresa}
        onChange={handleChange}
        isEscuro={isEscuro}
        type="number"
        maxLength={2} flex={undefined}      />
      <InputForm
        label="Filial"
        name="filial"
        value={form.filial}
        onChange={handleChange}
        isEscuro={isEscuro} flex={undefined} maxLength={undefined}      />
      <InputForm
        label="Código"
        name="codigo"
        value={form.codigo}
        onChange={handleChange}
        isEscuro={isEscuro} flex={undefined} maxLength={undefined}      />
      <InputForm
        label="Descrição"
        name="descricao"
        value={form.descricao}
        onChange={handleChange}
        isEscuro={isEscuro} flex={undefined} maxLength={undefined}      />
      <CheckboxForm
        label="Ativo"
        name="ativo"
        checked={form.ativo}
        onChange={handleChange}
      />

      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-end',
          gap: '1rem',
          marginTop: '1rem',
        }}
      >
        <BotaoPadrao label="Cadastrar Armazém" type="submit" onClick={undefined} />
      </div>
    </form>
  );
}
