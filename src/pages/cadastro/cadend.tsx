'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { refreshTokenIfNeeded } from '@/services/auth';
import Head from 'next/head';

import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';

interface FormEndereco {
  empresa: string;
  filial: string;
  armazem: string;
  tipo_endereco: string;
  tipo_bloqueio: string;
  codigo: string;
  capacidade_max: string;
  capacidade_min: string;
  bloco: string;
  nivel: string;
  rua: string;
  tipo: string;
  descricao: string;
  ativo: boolean;
}

export default function CadastroEndereco() {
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

  const [form, setForm] = useState<FormEndereco>({
    empresa: '',
    filial: '',
    armazem: '',
    tipo_endereco: '',
    tipo_bloqueio: '',
    codigo: '',
    capacidade_max: '',
    capacidade_min: '',
    bloco: '',
    nivel: '',
    rua: '',
    tipo: '',
    descricao: '',
    ativo: true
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
  
  const executaComFallback = async (
    nome: string,
    postFn: () => Promise<Response>,
    getFn: () => Promise<Response>
  ): Promise<string> => {
    try {
      const res = await postFn();

      if (!res.ok) {
        const data = await res.json();
        const erroDuplicado = Object.values(data)
          .flat()
          .some((msg: any) => typeof msg === 'string' && msg.includes('já existe'));

        if (erroDuplicado) {
          const getRes = await getFn();
          if (getRes.ok) {
            return `⚠️ ${nome} já existia (GET bem-sucedido)`;
          } else {
            return `❌ ${nome} já existia, mas o GET falhou`;
          }
        }

        return `❌ ${nome} falhou: ${JSON.stringify(data)}`;
      }

      return `✅ ${nome} criado`;
    } catch (err) {
      console.error(`Erro em ${nome}:`, err);
      return `❌ ${nome} erro inesperado`;
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const token = localStorage.getItem('accessToken');
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    const resultados: string[] = [];

    // chamadas
    resultados.push(
      await executaComFallback(
        "Bloco",
        () =>
          fetch('http://159.65.242.223:8003/api/v1/endereco-bloco/', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              empresa: form.empresa,
              filial: form.filial,
              codigo: form.bloco,
              armazem: form.armazem,
              rua: form.rua,
            }),
          }),
        () =>
          fetch(`http://159.65.242.223:8003/api/v1/endereco-bloco/${form.bloco}`, {
            method: 'GET',
            headers,
          })
      )
    );

    resultados.push(
      await executaComFallback(
        "Nível",
        () =>
          fetch('http://159.65.242.223:8003/api/v1/endereco-nivel', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              empresa:form.empresa,
              filial: form.filial,
              codigo: form.nivel,
              bloco: form.bloco,
              rua: form.rua,
              armazem: form.armazem,
            }),
          }),
        () =>
          fetch(`http://159.65.242.223:8003/api/v1/endereco-nivel/${form.nivel}`, {
            method: 'GET',
            headers,
          })
      )
    );

    resultados.push(
      await executaComFallback(
        "Tipo",
        () =>
          fetch('http://159.65.242.223:8003/api/v1/endereco-tipo', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              empresa: form.empresa,
              filial: form.filial,
              codigo: form.tipo,
              descricao: "teste",
            }),
          }),
        () =>
          fetch(`http://159.65.242.223:8003/api/v1/endereco-tipo/${form.tipo}`, {
            method: 'GET',
            headers,
          })
      )
    );

    resultados.push(
      await executaComFallback(
        "Rua",
        () =>
          fetch('http://159.65.242.223:8003/api/v1/endereco-rua', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              empresa: form.empresa,
              filial: form.filial,
              codigo: form.rua,
              armazem: form.armazem,
            }),
          }),
        () =>
          fetch(`http://159.65.242.223:8003/api/v1/endereco-rua/${form.rua}`, {
            method: 'GET',
            headers,
          })
      )
    );
    
    resultados.push(
      await executaComFallback(
        "Bloqueio",
        () =>
          fetch('http://159.65.242.223:8003/api/v1/endereco-bloqueio/', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              empresa: form.empresa,
              filial: form.filial,
              codigo: form.codigo,
              //ativo: form.ativo,
              descricao:form.descricao
            }),
          }),
        () =>
          fetch(`http://159.65.242.223:8003/api/v1/endereco-bloqueio/${form.codigo}`, {
            method: 'GET',
            headers,
          })
      )
    );

    resultados.push(
      await executaComFallback(
        "Endereço Principal",
        () =>
          fetch('http://159.65.242.223:8003/api/v1/endereco/', {
            method: 'POST',
            headers,
            body: JSON.stringify({
              empresa: form.empresa,
              filial: form.filial,
              armazem:form.armazem,
              bloqueio: form.tipo_bloqueio,
              tipo: form.tipo_endereco,
              rua: form.rua,
              bloco: form.bloco,
              nivel: form.nivel,
              //capacidade_max: form.capacidade_max,
              //capacidade_min: form.capacidade_min,
              codigo: form.codigo
            }),
          }),
        () =>
          fetch(`http://159.65.242.223:8003/api/v1/endereco/${form.codigo}`, {
            method: 'GET',
            headers,
          })
      )
    );
    console.log('Form', form);
    console.log('Resultados:', resultados);
    alert(resultados.join('\n'));
  };


  return (
    <form
      onSubmit={handleSubmit}
      style={{
        height: '100dvh',
        padding: '2rem',
        backgroundColor: '#ffffff',
        color: '#1a1a1a',
        display: 'flex',
        flexDirection: 'column',
        overflowY: 'auto',
        gap: '1.5rem'
      }}
    >
      <Head>
        <title>Cadastro de Endereço</title>
      </Head>
      <h1 style={{
        fontSize: '1.5rem',
        fontWeight: 'bold',
        textAlign: 'center'
      }}>
        🏢 Cadastro de Endereço
      </h1>

      <div style={{ display: 'flex', gap: '1rem' }}>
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

        <InputForm label="Armazém" name="armazem" value={form.armazem} onChange={handleChange}  flex={undefined} maxLength={5} />
          {limites['armazem'] && (
            <p style={{ color: 'red', fontSize: 12 }}>
              Limite de 4 caracteres atingido!
            </p>
          )}  

      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <InputForm label="Tipo de Endereço" name="tipo_endereco" value={form.tipo_endereco} onChange={handleChange}  flex={undefined} maxLength={4} />
          {limites['tipo_endereco'] && (
            <p style={{ color: 'red', fontSize: 12 }}>
              Limite de 4 caracteres atingido!
            </p>
          )}  

        <InputForm label="Tipo de Bloqueio" name="tipo_bloqueio" value={form.tipo_bloqueio} onChange={handleChange}  flex={undefined} maxLength={4} />
          {limites['tipo_bloqueio'] && (
            <p style={{ color: 'red', fontSize: 12 }}>
              Limite de 4 caracteres atingido!
            </p>
          )}  

        <InputForm label="Código" name="codigo" value={form.codigo} onChange={handleChange}  flex={undefined} maxLength={3} />
          {limites['codigo'] && (
            <p style={{ color: 'red', fontSize: 12 }}>
              Limite de 3 caracteres atingido!
            </p>
          )}  

      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <InputForm label="Capacidade Máxima" name="capacidade_max" value={form.capacidade_max} onChange={handleChange}  flex={undefined} maxLength={2147483647} />
          {limites['capacidade_max'] && (
            <p style={{ color: 'red', fontSize: 12 }}>
              Limite de 2147483647 caracteres atingido!
            </p>
          )}  

        <InputForm label="Capacidade Mínima" name="capacidade_min" value={form.capacidade_min} onChange={handleChange}  flex={undefined} maxLength={2147483648} />
          {limites['first_name'] && (
            <p style={{ color: 'red', fontSize: 12 }}>
              Limite de 2147483648 caracteres atingido!
            </p>
          )}  

        <InputForm label="Bloco" name="bloco" value={form.bloco} onChange={handleChange}  flex={undefined} maxLength={undefined} />
          {limites['bloco'] && (
            <p style={{ color: 'red', fontSize: 12 }}>
              Limite de 32 caracteres atingido!
            </p>
          )}  

        <InputForm label="Descrição" name="descricao" value={form.descricao} onChange={handleChange}  flex={undefined} maxLength={20} />
          {limites['descricao'] && (
            <p style={{ color: 'red', fontSize: 12 }}>
              Limite de 20 caracteres atingido!
            </p>
          )}  

      </div>

      <div style={{ display: 'flex', gap: '1rem' }}>
        <InputForm label="Nível" name="nivel" value={form.nivel} onChange={handleChange}  flex={undefined} maxLength={undefined} />
          {limites['nivel'] && (
            <p style={{ color: 'red', fontSize: 12 }}>
              Limite de 32 caracteres atingido!
            </p>
          )}  

        <InputForm label="Rua" name="rua" value={form.rua} onChange={handleChange}  flex={undefined} maxLength={undefined} />
          {limites['rua'] && (
            <p style={{ color: 'red', fontSize: 12 }}>
              Limite de 32 caracteres atingido!
            </p>
          )}  

        <InputForm label="Tipo" name="tipo" value={form.tipo} onChange={handleChange}  flex={undefined} maxLength={undefined} />
          {limites['tipo'] && (
            <p style={{ color: 'red', fontSize: 12 }}>
              Limite de 32 caracteres atingido!
            </p>
          )}  

      </div>

        <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
          <BotaoPadrao label="Cadastrar Endereço" type="submit" onClick={undefined} />
        </div>
      </form>
  );
}