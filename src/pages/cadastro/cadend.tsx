'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { refreshTokenIfNeeded } from '@/services/auth';
import { apiGet } from '@/services/api/apiGet';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';

import SelectModal from '@/components/GetApi/ModalGet';
import Head from 'next/head';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import FormCad from '@/components/Form/FormCad';


interface Empresa {
  id: number;
  codigo: string;
  nome_fantasia: string;
}

interface Filial {
  id: number;
  codigo: string;
  nome_fantasia: string;
}

interface FormEndereco {
  codigo: string;
  capacidade_max: string;
  capacidade_min: string;
  ativo: boolean;
  empresa: string;
  filial: string;
  armazem: string;
  tipo: string;
  bloqueio: string;
  rua: string;
  bloco: string;
  nivel: string;
}

export default function CadastroEndereco() {
  const router = useRouter();
  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});
  
  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [filiais, setFiliais] = useState<Filial[]>([]);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);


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
  
  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    }));
  }, [empresaSelecionada, filialSelecionada]);

  const [form, setForm] = useState<FormEndereco>({
    codigo: '',
    capacidade_max: '',
    capacidade_min: '',
    ativo: true,
    empresa: '',
    filial: '',
    armazem: '',
    tipo: '',
    bloqueio: '',
    rua: '',
    bloco: '',
    nivel: '',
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
  
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const token = localStorage.getItem('accessToken');
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

      console.log(form)

      //const dadosParaEnvio = {form};
      const resultado = await apiClient.post('/endereco/', form);

      if (resultado.success) {
        alert('✅ Endereço cadastrada com sucesso!');
        console.log('Resposta da API:', resultado.data);
      } else {
        alert(`❌ Erro ao cadastrar Endereço: ${resultado.error}`);
        console.error('Detalhe do erro:', resultado.detail);
      }
    };


  // Função para limpar o formulário
  function handleCancelar() {
    setForm({
      codigo: '',
      capacidade_max: '',
      capacidade_min: '',
      ativo: true,
      empresa: '',
      filial: '',
      armazem: '',
      tipo: '',
      bloqueio: '',
      rua: '',
      bloco: '',
      nivel: '',
    });
  }

  // Campos para o FormCad
  const fields = [
    {
      name: 'empresa',
      label: 'Empresa',
      value: form.empresa,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'filial',
      label: 'Filial',
      value: form.filial,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'codigo',
      label: 'Código',
      value: form.codigo,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'armazem',
      label: 'Armazém',
      value: form.armazem,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'tipo',
      label: 'Tipo de Endereço',
      value: form.tipo,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'bloqueio',
      label: 'Tipo de Bloqueio',
      value: form.bloqueio,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'bloco',
      label: 'Bloco',
      value: form.bloco,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'capacidade_max',
      label: 'Capacidade Máxima',
      value: form.capacidade_max,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'capacidade_min',
      label: 'Capacidade Mínima',
      value: form.capacidade_min,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'nivel',
      label: 'Nível',
      value: form.nivel,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'rua',
      label: 'Rua',
      value: form.rua,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
  ];

  return (
    <>
      <Head>
        <title>Cadastro de Endereço</title>
      </Head>
      <FormCad fields={fields} onSubmit={handleSubmit}>
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <BotaoPadrao label="Cadastrar Endereço" type="submit" onClick={undefined} />
          <BotaoPadrao label="Cancelar" type="button" onClick={handleCancelar} cor="cinza" />
        </div>
      </FormCad>
      {/* Modais de seleção fora do FormCad para não quebrar o layout */}
      
    </>
  );
}