'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from "@/utils/auth";

import InputForm from '@/components/InputForm';
import CheckboxForm from '@/components/CheckboxForm';
import BotaoPadrao from '@/components/BotaoPadrao';

interface PerfilForm {
  nome: string;
  permissoes: string[];
}

const grupos = {
  Recebimento: [
    { codigo: 'RECEBIMENTO_CADASTRAR', descricao: 'Cadastrar Nota' },
    { codigo: 'RECEBIMENTO_CONSULTAR', descricao: 'Consultar Recebimentos' },
  ],
  Contagem: [
    { codigo: 'CONTAGEM_INICIAR', descricao: 'Iniciar Contagem' },
    { codigo: 'CONTAGEM_FINALIZAR', descricao: 'Finalizar Contagem' },
  ],
};

export default function CadPerfil() {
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

  const [form, setForm] = useState<PerfilForm>({
    nome: '',
    permissoes: [],
  });

  const handleInputChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const togglePermissao = (codigo: string) => {
    setForm(prev => ({
      ...prev,
      permissoes: prev.permissoes.includes(codigo)
        ? prev.permissoes.filter(p => p !== codigo)
        : [...prev.permissoes, codigo],
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('http://159.65.242.223:8003/api/v1/perfil/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Perfil cadastrado com sucesso!');
        console.log('Resposta da API:', data);
      } else {
        alert(`❌ Erro ao cadastrar perfil: ${data.message || 'Verifique os dados.'}`);
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('❌ Erro ao cadastrar perfil. Tente novamente.');
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem', textAlign: 'center' }}>
        🔐 Cadastro de Perfil
      </h1>

      <InputForm label="Nome do Perfil" name="nome" value={form.nome} onChange={handleInputChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />

      {/* Grupos de Permissões */}
      {Object.entries(grupos).map(([grupoNome, permissoes]) => (
        <div key={grupoNome} style={{ border: '1px solid #ccc', borderRadius: '8px', padding: '1rem' }}>
          <h4 style={{ marginBottom: '0.5rem' }}>{grupoNome}</h4>
          {permissoes.map(p => (
            <CheckboxForm
              key={p.codigo}
              label={p.descricao}
              name={p.codigo}
              checked={form.permissoes.includes(p.codigo)}
              onChange={() => togglePermissao(p.codigo)}
            />
          ))}
        </div>
      ))}

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
        <BotaoPadrao label="Cadastrar Perfil" type="submit" onClick={undefined} />
      </div>
    </form>
  );
}
