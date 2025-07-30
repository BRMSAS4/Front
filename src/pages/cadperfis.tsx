'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import { refreshTokenIfNeeded } from "@/utils/auth";

import InputForm from '@/components/InputForm';
import BotaoPadrao from '@/components/BotaoPadrao';
import { JSX } from 'react/jsx-runtime';

interface FormState {
  ativo: boolean;
  empresa: string;
  filial: string;
  perfil_acesso: string;
  nameuser: string;
}

export default function CadastroPerfis(): JSX.Element {
  const { tema } = useTheme();
  const isEscuro = tema === 'escuro';
  const router = useRouter();

  const [form, setForm] = useState<FormState>({
    ativo: true,
    empresa: '',
    filial: '',
    perfil_acesso: '',
    nameuser: ''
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
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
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
      alert('❌ Erro ao cadastrar Filial. Tente novamente.');
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4 max-w-3xl mx-auto">
      <h2 className="text-xl font-bold text-center">Cadastro de Perfis</h2>

      <div className="flex gap-4">
        <InputForm
          label="Empresa"
          name="empresa"
          value={form.empresa}
          onChange={handleChange}
          isEscuro={isEscuro} flex={undefined} maxLength={undefined}        />
        <InputForm
          label="Filial"
          name="filial"
          value={form.filial}
          onChange={handleChange}
          isEscuro={isEscuro} flex={undefined} maxLength={undefined}        />
      </div>

      <InputForm
        label="Usuário"
        name="nameuser"
        value={form.nameuser}
        onChange={handleChange}
        isEscuro={isEscuro} flex={undefined} maxLength={undefined}      />

      <InputForm
        label="Perfil Acesso"
        name="perfil_acesso"
        value={form.perfil_acesso}
        onChange={handleChange}
        isEscuro={isEscuro}
        type="text" flex={undefined} maxLength={undefined}      />

      <div className="flex justify-end gap-4 mt-8">
        <BotaoPadrao label="Cancelar" onClick={() => router.back()} tipo="secundario" />
        <BotaoPadrao label="Salvar" type="submit" onClick={undefined} />
      </div>
    </form>
  );
}
