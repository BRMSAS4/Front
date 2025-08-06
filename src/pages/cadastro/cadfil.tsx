'use client';
import { useState, useEffect, ChangeEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';

import { useRouter } from 'next/navigation';

import { refreshTokenIfNeeded } from '@/services/auth';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';

// Removido interface FormFilial pois não é permitido em arquivos JS

export default function CadastroFilial() {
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

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked, maxLength } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    // Verifica o limite de caracteres (somente se for texto)
    if (type !== 'checkbox') {
      setLimiteAtingido(prev => ({
        ...prev,
        [name]: maxLength !== -1 && value.length >= maxLength,
      }));
    }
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


      <InputForm label="Código" name="codigo" value={form.codigo} onChange={handleChange}  flex={undefined} maxLength={4}  />
        {limites['codigo'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 4 caracteres atingido!
          </p>
        )}

      <InputForm label="CNPJ" name="cnpj" value={form.cnpj} onChange={handleChange}  flex={undefined} maxLength={14}  />
        {limites['cnpj'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 14 caracteres atingido!
          </p>
        )}

      <InputForm label="Empresa" name="empresa" value={form.empresa} onChange={handleChange}  flex={undefined} maxLength={2}  />
        {limites['empresa'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 2 caracteres atingido!
          </p>
        )}

      <InputForm label="Razão Social" name="razao_social" value={form.razao_social} onChange={handleChange}  flex={undefined} maxLength={150}  />
        {limites['razao_social'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 150 caracteres atingido!
          </p>
        )}

      <InputForm label="Nome Fantasia" name="nome_fantasia" value={form.nome_fantasia} onChange={handleChange}  flex={undefined} maxLength={100}  />
        {limites['nome_fantasia'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 100 caracteres atingido!
          </p>
        )}

      <InputForm label="CEP" name="cep" value={form.cep} onChange={handleChange}  flex={undefined} maxLength={8}  />
        {limites['cep'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 8 caracteres atingido!
          </p>
        )}

      <InputForm label="Estado" name="estado" value={form.estado} onChange={handleChange}  flex={undefined} maxLength={2}  />
        {limites['estado'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 2 caracteres atingido!
          </p>
        )}

      <InputForm label="Cidade" name="cidade" value={form.cidade} onChange={handleChange}  flex={undefined} maxLength={40}  />
        {limites['cidade'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 40 caracteres atingido!
          </p>
        )}
 
      <InputForm label="Bairro" name="bairro" value={form.bairro} onChange={handleChange}  flex={undefined} maxLength={40}  />
        {limites['bairro'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 40 caracteres atingido!
          </p>
        )}

      <InputForm label="Endereço" name="endereco" value={form.endereco} onChange={handleChange}  flex={undefined} maxLength={100}  />
        {limites['endereco'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 100 caracteres atingido!
          </p>
        )}

      <InputForm label="Número" name="numero" value={form.numero} onChange={handleChange}  flex={undefined} maxLength={6}  />
        {limites['numero'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 6 caracteres atingido!
          </p>
        )}

      <InputForm label="Complemento" name="complemento" value={form.complemento} onChange={handleChange}  flex={undefined} maxLength={125}  />
        {limites['complemento'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 125 caracteres atingido!
          </p>
        )}

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
        <BotaoPadrao label="Cancelar" onClick={() => router.back()} tipo="secundario" />
        <BotaoPadrao label="Salvar" type="submit" onClick={undefined} />
      </div>
    </form>

  );
}