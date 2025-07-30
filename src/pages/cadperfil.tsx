'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import { refreshTokenIfNeeded } from "@/utils/auth";
import InputForm from '@/components/InputForm';
import BotaoPadrao from '@/components/BotaoPadrao';
import { JSX } from 'react/jsx-runtime';

interface FormState {
  nameuser: string;
  cnpj: string;
}

export default function CadastroPerfil(): JSX.Element {
  const { tema } = useTheme();
  const isEscuro = tema === 'escuro';
  const router = useRouter(); 

  const [form, setForm] = useState<FormState>({
    nameuser: '',
    cnpj: '',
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
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log('📥 Dados do perfil:', form);
    // mesma lógica de envio
  };

  const handleCancelar = () => {
    setForm({ nameuser: '', cnpj: '' });
    alert('❌ Cadastro cancelado.');
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4 max-w-xl mx-auto">
      <h2 className="text-xl font-bold text-center">👤 Cadastro de Perfil</h2>

      <InputForm
        label="Nome de Usuário"
        name="nameuser"
        value={form.nameuser}
        onChange={handleChange}
        isEscuro={isEscuro} flex={undefined} maxLength={undefined}      />

      <InputForm
        label="CNPJ"
        name="cnpj"
        value={form.cnpj}
        onChange={handleChange}
        isEscuro={isEscuro} flex={undefined} maxLength={undefined}      />

      <div className="flex justify-end gap-4">
        <BotaoPadrao label="Cancelar" onClick={handleCancelar} tipo="secundario" />
        <BotaoPadrao label="Salvar" type="submit" onClick={undefined} />
      </div>
    </form>
  );
}
