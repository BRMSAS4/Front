'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from '@/services/auth';

import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import CheckboxForm from '@/components/Form/CheckboxForm';

interface EmpresaForm {
  cnpj: string;
  codigo: string;
  razao_social: string;
  nome_fantasia: string;
  cep: string;
  estado: string;
  cidade: string;
  bairro: string;
  endereco: string;
  numero: string;
  complemento: string;
  is_active: boolean;
}

export default function CadastroEmpresa() {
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

  const [form, setForm] = useState<EmpresaForm>({
    cnpj: '',
    codigo: '',
    razao_social: '',
    nome_fantasia: '',
    cep: '',
    estado: '',
    cidade: '',
    bairro: '',
    endereco: '',
    numero: '',
    complemento: '',
    is_active: true,
  });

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

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('accessToken');
      const response = await fetch('http://159.65.242.223:8003/api/v1/empresa/', {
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
        🏢 Cadastro de Empresa
      </h1>

      <InputForm label="CNPJ" name="cnpj" value={form.cnpj} onChange={handleChange}  flex={undefined} maxLength={14} />
        {limites['cnpj'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 14 caracteres atingido!
          </p>
        )}

        <InputForm label="Código" name="codigo" value={form.codigo} onChange={handleChange}  flex={undefined} maxLength={2} />
        {limites['codigo'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 2 caracteres atingido!
          </p>
        )}    

        <InputForm label="Razão Social" name="razao_social" value={form.razao_social} onChange={handleChange}  flex={undefined} maxLength={150} />
        {limites['razao_social'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 150 caracteres atingido!
          </p>
        )}

        <InputForm label="Nome Fantasia" name="nome_fantasia" value={form.nome_fantasia} onChange={handleChange}  flex={undefined} maxLength={100} />
        {limites['nome_fantasia'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 100 caracteres atingido!
          </p>
        )}

        <InputForm label="CEP" name="cep" value={form.cep} onChange={handleChange}  flex={undefined} maxLength={8} />
        {limites['cep'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 8 caracteres atingido!
          </p>
        )}  

        <InputForm label="Estado" name="estado" value={form.estado} onChange={handleChange}  flex={undefined} maxLength={2} />
        {limites['estado'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 2 caracteres atingido!
          </p>
        )}   

        <InputForm label="Cidade" name="cidade" value={form.cidade} onChange={handleChange}  flex={undefined} maxLength={40} />
        {limites['cidade'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 40 caracteres atingido!
          </p>
        )}   

        <InputForm label="Bairro" name="bairro" value={form.bairro} onChange={handleChange}  flex={undefined} maxLength={40} />
        {limites['bairro'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 40 caracteres atingido!
          </p>
        )}    

        <InputForm label="Endereço" name="endereco" value={form.endereco} onChange={handleChange}  flex={undefined} maxLength={100} />
        {limites['endereco'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 100 caracteres atingido!
          </p>
        )}     

        <InputForm label="Número" name="numero" value={form.numero} onChange={handleChange}  flex={undefined} maxLength={6} />
        {limites['numero'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 14 caracteres atingido!
          </p>
        )}    

        <InputForm label="Complemento" name="complemento" value={form.complemento} onChange={handleChange}  flex={undefined} maxLength={125} />
        {limites['complemento'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 125 caracteres atingido!
          </p>
        )}

      <CheckboxForm label="Ativo" name="is_active" checked={form.is_active} onChange={handleChange} />

      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
        <BotaoPadrao label="Cadastrar Empresa" type="submit" onClick={undefined} />
      </div>
    </form>
  );
}