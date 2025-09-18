'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { refreshTokenIfNeeded } from '@/services/auth';
import { apiGet } from '@/services/api/apiGet';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import CheckboxForm from '@/components/Form/CheckboxForm';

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

interface FormPicking {
    empresa: string;
    filial: string;
    armazem: string;
    codigo: string;
    fixo: boolean;
    capacidade_max: string;
    capacidade_min: string;
    ativo: string;
    tipo_bloqueio: string;
    rua: string;
    bloco: string;
    nivel: string;
}

export default function CadZona() {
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

  const [form, setForm] = useState<FormPicking>({
    empresa: '',
    filial: '',
    armazem: '',
    codigo: '',
    fixo: true,
    capacidade_max: '',
    capacidade_min: '',
    ativo: '',
    tipo_bloqueio: '',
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
      const resultado = await apiClient.post('/picking/', form);

      if (resultado.success) {
        alert('✅ Picking cadastrada com sucesso!');
        console.log('Resposta da API:', resultado.data);
      } else {
        alert(`❌ Erro ao cadastrar Picking: ${resultado.error}`);
        console.error('Detalhe do erro:', resultado.detail);
      }
    };
    console.log('Form State:', form);

  // Função para limpar o formulário
  function handleCancelar() {
    setForm({
      empresa: '',
      filial: '',
      armazem: '',
      codigo: '',
      fixo: true,
      capacidade_max: '',
      capacidade_min: '',
      ativo: '',
      tipo_bloqueio: '',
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
      name: 'armazem',
      label: 'Armazém',
      value: form.armazem,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'codigo',
      label: 'Codigo',
      value: form.codigo,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'capacidade_max',
      label: 'Capacidade Maxima',
      value: form.capacidade_max,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'capacidade_min',
      label: 'Capacidade Minimo',
      value: form.capacidade_min,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'tipo_bloqueio',
      label: 'Tipo Bloqueio',
      value: form.tipo_bloqueio,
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
    {
      name: 'bloco',
      label: 'Bloco',
      value: form.bloco,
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
      name: 'fixo',
      label: 'Fixo',
      value: form.fixo,
      onChange: handleChange,
      type: 'checkbox',
    },
  ];

  return (
    <>
      <Head>
        <title>Cadastro de Picking</title>
      </Head>
      <FormCad
        fields={fields}
        onSubmit={handleSubmit}
        caminho="cadastro > cadastro picking"
      >
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
          <BotaoPadrao label="Cadastrar Zona" type="submit" onClick={undefined} />
        </div>
      </FormCad>
      
      {/* Modais de seleção fora do FormCad para não quebrar o layout */}
      {showModalEmpresa && (
        <SelectModal
          title="Selecionar Empresa"
          url="http://159.65.242.223:8003/api/v1/empresa/"
          displayField={(item: Empresa) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(empresa: Empresa) => {
            setForm({ ...form, empresa: empresa.codigo, filial: '' });
            setShowModalEmpresa(false);
          }}
          onClose={() => setShowModalEmpresa(false)}
        />
      )}
      {showModalFilial && (
        <SelectModal
          title="Selecionar Filial"
          url={`http://159.65.242.223:8003/api/v1/filial/?empresa=${form.empresa}`}
          displayField={(item: Filial) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(filial: Filial) => {
            setForm({ ...form, filial: filial.codigo });
            setShowModalFilial(false);
          }}
          onClose={() => setShowModalFilial(false)}
        />
      )}
    </>
  );
}