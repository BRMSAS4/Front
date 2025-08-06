'use client';

import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/router';

import { refreshTokenIfNeeded } from '@/services/auth';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';

interface FornecedorForm {
  cnpj: string;
  empresa: string;
  filial: string;
  razao_social: string;
  nome_fantasia: string;
  codigo: string;
  ativo: boolean;
}

export default function CadastroFornecedor() {
  const { tema } = useTheme();
  {/*const isEscuro = tema === 'escuro';*/}
  const router = useRouter();
  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});

  const [form, setForm] = useState<FornecedorForm>({
    cnpj: '',
    empresa: '',
    filial: '',
    razao_social: '',
    nome_fantasia: '',
    codigo: '',
    ativo: true,
  });

  useEffect(() => {
    const validarToken = async () => {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        alert('Sessão expirada. Faça login novamente.');
        router.push('/');
      }
    };

    validarToken();
  }, [router]);


  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, maxLength } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: value,
    }));

    setLimiteAtingido(prev => ({
      ...prev,
      [name]: maxLength !== -1 && value.length >= maxLength,
    }));
  };


  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    console.log('Dados do fornecedor:', form);

    try {
      const token = localStorage.getItem('accessToken');

      const response = await fetch('http://159.65.242.223:8003/api/v1/fornecedor/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Fornecedor cadastrada com sucesso!');
        console.log('Resposta da API:', data);
      } else {
        alert(`❌ Erro ao cadastrar Fornecedor: ${data.message || 'Verifique os dados.'}`);
        console.log('Resposta da API:', data);
      }
    } catch (error) {
      console.error('Erro na requisição:', error);
      alert('❌ Erro ao cadastrar Fornecedor. Tente novamente.');
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', textAlign: 'center' }}>👤 Cadastro de Fornecedor</h2>

      <div style={{ display: 'flex', gap: '1rem' }}>
      <InputForm label="Empresa" name="empresa" value={form.empresa} onChange={handleChange} flex={undefined} maxLength={2}  />
        {limites['empresa'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 2 caracteres atingido!
          </p>
        )}

      <InputForm label="Filial" name="filial" value={form.filial} onChange={handleChange} flex={undefined} maxLength={4}  />
        {limites['filial'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 4 caracteres atingido!
          </p>
        )}

      <InputForm label="CNPJ" name="cnpj" value={form.cnpj} onChange={handleChange} flex={undefined} maxLength={14}  />
        {limites['cnpj'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 14 caracteres atingido!
          </p>
        )}
      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <InputForm
          label="Razão Social"
          name="razao_social"
          value={form.razao_social}
          onChange={handleChange}
          flex={undefined} maxLength={2} 
        />
        {limites['razao_social'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 20 caracteres atingido!
          </p>
        )}

        <InputForm
          label="Nome Fantasia"
          name="nome_fantasia"
          value={form.nome_fantasia}
          onChange={handleChange}
          flex={undefined} maxLength={10}         
        />
        {limites['nome_fantasia'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 12 caracteres atingido!
          </p>
        )}

      </div>

      <InputForm
        label="Código"
        name="codigo"
        value={form.codigo}
        onChange={handleChange}
        flex={undefined} maxLength={10}       
      />
      {limites['codigo'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 10 caracteres atingido!
          </p>
      )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
        <BotaoPadrao label="Cancelar" onClick={() => router.back()} tipo="secundario" />
        <BotaoPadrao label="Salvar" type="submit" onClick={undefined} />
      </div>
    </form>
  );
}
