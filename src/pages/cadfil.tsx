'use client';
import { useState, useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from "@/utils/auth";
import { useRouter } from 'next/navigation';

import InputForm from '@/components/InputForm';
import BotaoPadrao from '@/components/BotaoPadrao';

// Removido interface FormFilial pois não é permitido em arquivos JS

export default function CadastroFilial() {
  const { tema } = useTheme();
  //const isEscuro = tema === 'escuro';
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
    codigo: '',
    razao_social: '',
    nome_fantasia: '',
    cnpj: '',
    cep: '',
    estado: '',
    cidade: '',
    bairro: '',
    endereco: '',
    numero: '',
    complemento: '',
    ativo: true,
    is_active: true,
  });

  const handleChange = (e: { target: { name: any; value: any; type: any; checked: any; }; }) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e: { preventDefault: () => void; }) => {
    e.preventDefault();
    try {
      const response = await fetch('/api/filial', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(form),
      });
      const data = await response.json();

      if (response.ok) {
        alert('✅ Filial cadastrada com sucesso!');
        console.log('Resposta da API:', data);
      } else {
        alert(`❌ Erro ao cadastrar Filial: ${data.message || 'Verifique os dados.'}`);
        console.log('Resposta da API:', data);
      }
    } catch (error) {
      console.error('Erro na requisição:', error);
      alert('❌ Erro ao cadastrar Filial. Tente novamente.');
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', textAlign: 'center' }}>Cadastro de Filial</h2>


        <InputForm label="Código" name="codigo" value={form.codigo} onChange={handleChange} isEscuro={undefined} flex={undefined} maxLength={undefined}  />
        <InputForm label="CNPJ" name="cnpj" value={form.cnpj} onChange={handleChange} isEscuro={undefined} flex={undefined} maxLength={undefined}  />
        <InputForm label="Empresa" name="empresa" value={form.empresa} onChange={handleChange} isEscuro={undefined} flex={undefined} maxLength={undefined}  />
        <InputForm label="Razão Social" name="razao_social" value={form.razao_social} onChange={handleChange} isEscuro={undefined} flex={undefined} maxLength={undefined}  />
        <InputForm label="Nome Fantasia" name="nome_fantasia" value={form.nome_fantasia} onChange={handleChange} isEscuro={undefined} flex={undefined} maxLength={undefined}  />

        <InputForm label="CEP" name="cep" value={form.cep} onChange={handleChange} isEscuro={undefined} flex={undefined} maxLength={undefined}  />
        <InputForm label="Estado" name="estado" value={form.estado} onChange={handleChange} isEscuro={undefined} flex={undefined} maxLength={undefined}  />
        <InputForm label="Cidade" name="cidade" value={form.cidade} onChange={handleChange} isEscuro={undefined} flex={undefined} maxLength={undefined}  />
        <InputForm label="Bairro" name="bairro" value={form.bairro} onChange={handleChange} isEscuro={undefined} flex={undefined} maxLength={undefined}  />
        <InputForm label="Endereço" name="endereco" value={form.endereco} onChange={handleChange} isEscuro={undefined} flex={undefined} maxLength={undefined}  />
        <InputForm label="Número" name="numero" value={form.numero} onChange={handleChange} isEscuro={undefined} flex={undefined} maxLength={undefined}  />
        <InputForm label="Complemento" name="complemento" value={form.complemento} onChange={handleChange} isEscuro={undefined} flex={undefined} maxLength={undefined}  />

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
        <BotaoPadrao label="Cancelar" onClick={() => router.back()} tipo="secundario" />
        <BotaoPadrao label="Salvar" type="submit" onClick={undefined} />
      </div>
    </form>

  );
}