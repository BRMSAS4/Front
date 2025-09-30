'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import {apiClient } from '@/services/api/apiClient';
import { refreshTokenIfNeeded } from '@/services/auth';

import FormCad from '@/components/Form/FormCad';
import BotaoPadrao from '@/components/Button/BotaoPadrao';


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
  //const { tema } = useTheme();
  const router = useRouter();
  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});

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

  function formatarCNPJ(cnpj: string): string {
    const somenteNumeros = cnpj.replace(/\D/g, '').slice(0, 14);
    return somenteNumeros
      .replace(/^(\d{2})(\d)/, '$1.$2')
      .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1/$2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  }

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, maxLength, type, checked } = e.target;

    let novoValor = value;

    if (name === 'cnpj') {
      novoValor = formatarCNPJ(value);
    }

    // Corrige para checkbox
    if (type === 'checkbox') {
      setForm(prev => ({
        ...prev,
        [name]: checked,
      }));
      return;
    }

    setForm(prev => ({
      ...prev,
      [name]: novoValor,
    }));

    setLimiteAtingido(prev => ({
      ...prev,
      [name]: maxLength !== -1 && novoValor.length >= maxLength,
    }));
  };

const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
  e.preventDefault();

    const dadosParaEnvio = {
      ...form,
      cnpj: form.cnpj.replace(/\D/g, ''), // remove máscara do CNPJ
    };

    const resultado = await apiClient.post('/empresa/', dadosParaEnvio);

    if (resultado.success) {
      alert('✅ Empresa cadastrada com sucesso!');
      console.log('Resposta da API:', resultado.data);
    } else {
      alert(`❌ Erro ao cadastrar Empresa: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
    }
  };

  const fields = [
    { name: 'cnpj', label: 'CNPJ', value: form.cnpj, onChange: handleChange, type: 'text' },
    { name: 'codigo', label: 'Código', value: form.codigo, onChange: handleChange, type: 'text' },
    { name: 'razao_social', label: 'Razão Social', value: form.razao_social, onChange: handleChange, type: 'text' },
    { name: 'nome_fantasia', label: 'Nome Fantasia', value: form.nome_fantasia, onChange: handleChange, type: 'text' },
    { name: 'cep', label: 'CEP', value: form.cep, onChange: handleChange, type: 'text' },
    { name: 'estado', label: 'Estado', value: form.estado, onChange: handleChange, type: 'text' },
    { name: 'cidade', label: 'Cidade', value: form.cidade, onChange: handleChange, type: 'text' },
    { name: 'bairro', label: 'Bairro', value: form.bairro, onChange: handleChange, type: 'text' },
    { name: 'endereco', label: 'Endereço', value: form.endereco, onChange: handleChange, type: 'text' },
    { name: 'numero', label: 'Número', value: form.numero, onChange: handleChange, type: 'text' },
    { name: 'complemento', label: 'Complemento', value: form.complemento, onChange: handleChange, type: 'text' },
    { name: 'is_active', label: 'Ativo', value: form.is_active, onChange: handleChange, type: 'checkbox' },
  ];

  // Função para limpar o formulário
  function handleCancelar() {
    setForm({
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
  }

  return (
    <FormCad
      fields={fields}
      onSubmit={handleSubmit}
      caminho="cadastro > empresa"
    >
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
    <BotaoPadrao label="Salvar" type="submit" onClick={undefined} tipo="verde" />
    <BotaoPadrao label="Cancelar" type="button" onClick={handleCancelar} tipo="vermelho" />
        </div>
    </FormCad>
  );
}
