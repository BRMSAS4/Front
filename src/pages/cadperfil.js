'use client';
import { useState, useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import { refreshTokenIfNeeded } from "@/utils/auth";
import InputForm from '@/components/InputForm';
import BotaoPadrao from '@/components/BotaoPadrao';

export default function CadastroPerfil() {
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
    cnpj: '',
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('📥 Dados do perfil:', form);
    // mesma lógica de envio
  };

  const handleCancelar = () => {
    setForm({ nameuser: '', cnpj: '' });
    alert('❌ Cadastro cancelado.');
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-4 max-w-xl mx-auto" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', textAlign: 'center' }}>👤 Cadastro de Perfil</h2>

      <InputForm label="Nome de Usuário" name="nameuser" value={form.nameuser} onChange={handleChange} isEscuro={isEscuro} />
      <InputForm label="CNPJ" name="cnpj" value={form.cnpj} onChange={handleChange} isEscuro={isEscuro} />

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
        <BotaoPadrao label="Cancelar" onClick={handleCancelar} tipo="secundario" />
        <BotaoPadrao label="Salvar" type="submit" />
      </div>
    </form>
  );
}
