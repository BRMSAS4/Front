'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from "@/utils/auth";

import InputForm from '@/components/InputForm';
import CheckboxForm from '@/components/CheckboxForm';
import BotaoPadrao from '@/components/BotaoPadrao';

interface ClienteForm {
  codigo: string;
  loja: string;
  tipo: string;
  razao_social: string;
  nome_fantasia: string;
  cnpj: string;
  inscricao_estadual: string;
  endereco: string;
  numero: string;
  complemento: string;
  cep: string;
  bairro: string;
  municipio: string;
  estado: string;
  observacao: string;
  email: string;
  telefone: string;
  ativo: boolean;
  empresa: string;
  filial: string;
}

export default function CadastroCliente() {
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

  const [form, setForm] = useState<ClienteForm>({
    codigo: '',
    loja: '',
    tipo: '',
    razao_social: '',
    nome_fantasia: '',
    cnpj: '',
    inscricao_estadual: '',
    endereco: '',
    numero: '',
    complemento: '',
    cep: '',
    bairro: '',
    municipio: '',
    estado: '',
    observacao: '',
    email: '',
    telefone: '',
    ativo: true,
    empresa: '',
    filial: '',
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('http://159.65.242.223:8003/api/v1/cliente/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Empresa cadastrada com sucesso!');
        console.log('Resposta da API:', data);
      } else {
        alert(`❌ Erro ao cadastrar empresa: ${data.message || 'Verifique os dados.'}`);
        console.log('Erro API:', data);
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('❌ Erro ao cadastrar empresa. Tente novamente.');
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem', textAlign: 'center' }}>
        Cadastro de Cliente
      </h1>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <InputForm label="Código" name="codigo" value={form.codigo} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
        <InputForm label="Loja" name="loja" value={form.loja} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
        <InputForm label="Tipo" name="tipo" value={form.tipo} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <InputForm label="Razão Social" name="razao_social" value={form.razao_social} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
        <InputForm label="Nome Fantasia" name="nome_fantasia" value={form.nome_fantasia} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
        <InputForm label="CNPJ" name="cnpj" value={form.cnpj} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
        <InputForm label="Inscrição Estadual" name="inscricao_estadual" value={form.inscricao_estadual} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
      </div>

      <InputForm label="Endereço" name="endereco" value={form.endereco} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
      <InputForm label="Número" name="numero" value={form.numero} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
      <InputForm label="Complemento" name="complemento" value={form.complemento} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />

      <InputForm label="CEP" name="cep" value={form.cep} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
      <InputForm label="Bairro" name="bairro" value={form.bairro} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
      <InputForm label="Município" name="municipio" value={form.municipio} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
      <InputForm label="Estado" name="estado" value={form.estado} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
      <InputForm label="Observacao" name="observacao" value={form.observacao} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />

      <InputForm label="Email" name="email" value={form.email} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
      <InputForm label="Telefone" name="telefone" value={form.telefone} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />

      <div style={{ display: 'flex', gap: '1rem' }}>
        <CheckboxForm label="Ativo" name="ativo" checked={form.ativo} onChange={handleChange} />
        <InputForm label="Empresa" name="empresa" value={form.empresa} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
        <InputForm label="Filial" name="filial" value={form.filial} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
      </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
          <BotaoPadrao label="Cancelar" onClick={() => router.back()} tipo="secundario" />
          <BotaoPadrao label="Salvar" type="submit" onClick={undefined} />
        </div>
      </form>
        );
      }