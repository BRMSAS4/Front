'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from '@/services/auth';

import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import CheckboxForm from '@/components/Form/CheckboxForm';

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
      <InputForm label="Código" name="codigo" value={form.codigo} onChange={handleChange}  flex={undefined} maxLength={6} />
        {limites['codigo'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 6 caracteres atingido!
          </p>
        )}
      
      <InputForm label="Loja" name="loja" value={form.loja} onChange={handleChange}  flex={undefined} maxLength={2} />
        {limites['loja'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 2 caracteres atingido!
          </p>
        )}

      <InputForm label="Tipo" name="tipo" value={form.tipo} onChange={handleChange}  flex={undefined} maxLength={1} />
        {limites['tipo'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 1 caracteres atingido!
          </p>
        )}

      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
      
      <InputForm label="Razão Social" name="razao_social" value={form.razao_social} onChange={handleChange}  flex={undefined} maxLength={100} />
        {limites['razao_social'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 100 caracteres atingido!
          </p>
        )}

      <InputForm label="Nome Fantasia" name="nome_fantasia" value={form.nome_fantasia} onChange={handleChange}  flex={undefined} maxLength={100} />
        {limites['nome_fantasia'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 100 caracteres atingido!
          </p>
        )}

      <InputForm label="CNPJ" name="cnpj" value={form.cnpj} onChange={handleChange}  flex={undefined} maxLength={14} />
        {limites['cnpj'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 14 caracteres atingido!
          </p>
        )}
      <InputForm label="Inscrição Estadual" name="inscricao_estadual" value={form.inscricao_estadual} onChange={handleChange}  flex={undefined} maxLength={30} />
        {limites['inscricao_Estadual'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 30 caracteres atingido!
          </p>
        )}
      </div>

    <InputForm label="Endereço" name="endereco" value={form.endereco} onChange={handleChange}  flex={undefined} maxLength={100} />
      {limites['endereco'] && (
        <p style={{ color: 'red', fontSize: 12 }}>
          Limite de 100 caracteres atingido!
        </p>
      )}

    <InputForm label="Número" name="numero" value={form.numero} onChange={handleChange}  flex={undefined} maxLength={20} />
        {limites['numero'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 20 caracteres atingido!
          </p>
        )}

      <InputForm label="Complemento" name="complemento" value={form.complemento} onChange={handleChange}  flex={undefined} maxLength={150} />
        {limites['complemento'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 150 caracteres atingido!
          </p>
        )}

      <InputForm label="CEP" name="cep" value={form.cep} onChange={handleChange}  flex={undefined} maxLength={8} />
        {limites['cep'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 8 caracteres atingido!
          </p>
        )}

      <InputForm label="Bairro" name="bairro" value={form.bairro} onChange={handleChange}  flex={undefined} maxLength={50} />
        {limites['bairro'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 50 caracteres atingido!
          </p>
        )}   

      <InputForm label="Município" name="municipio" value={form.municipio} onChange={handleChange}  flex={undefined} maxLength={50} />
        {limites['municipio'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 50 caracteres atingido!
          </p>
        )}    

      <InputForm label="Estado" name="estado" value={form.estado} onChange={handleChange}  flex={undefined} maxLength={2} />
      {limites['estado'] && (
        <p style={{ color: 'red', fontSize: 12 }}>
          Limite de 2 caracteres atingido!
        </p>
      )}     
      
      <InputForm label="Observacao" name="observacao" value={form.observacao} onChange={handleChange}  flex={undefined} maxLength={255} />
      {limites['observacao'] && (
        <p style={{ color: 'red', fontSize: 12 }}>
          Limite de 255 caracteres atingido!
        </p>
      )}     

      <InputForm label="Email" name="email" value={form.email} onChange={handleChange}  flex={undefined} maxLength={150} />
      {limites['email'] && (
        <p style={{ color: 'red', fontSize: 12 }}>
          Limite de 150 caracteres atingido!
        </p>
      )}      

      <InputForm label="Telefone" name="telefone" value={form.telefone} onChange={handleChange}  flex={undefined} maxLength={11} />
      {limites['telefone'] && (
        <p style={{ color: 'red', fontSize: 12 }}>
          Limite de 11 caracteres atingido!
        </p>
      )}     

      <div style={{ display: 'flex', gap: '1rem' }}>
        <CheckboxForm label="Ativo" name="ativo" checked={form.ativo} onChange={handleChange} />
        <InputForm label="Empresa" name="empresa" value={form.empresa} onChange={handleChange}  flex={undefined} maxLength={2} />
          {limites['empresa'] && (
              <p style={{ color: 'red', fontSize: 12 }}>
                Limite de 2 caracteres atingido!
              </p>
            )}     
                
      <InputForm label="Filial" name="filial" value={form.filial} onChange={handleChange}  flex={undefined} maxLength={4} />
        {limites['filial'] && (
          <p style={{ color: 'red', fontSize: 12 }}>
            Limite de 4 caracteres atingido!
          </p>
        )}     
           </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
          <BotaoPadrao label="Cancelar" onClick={() => router.back()} tipo="secundario" />
          <BotaoPadrao label="Salvar" type="submit" onClick={undefined} />
        </div>
      </form>
        );
      }