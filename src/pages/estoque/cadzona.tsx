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

interface FormZona {
    empresa: string;
    filial: string;
    armazem: string;
    inicio: string;
    final: string;
    codigo: string;
    descricao: string;
    status: string;
}

export default function CadZona() {
  const router = useRouter();
  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});
  
  const { empresaSelecionada, filialSelecionada } = useUserContext();

  //const [empresas, setEmpresas] = useState<Empresa[]>([]);
  //const [filiais, setFiliais] = useState<Filial[]>([]);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [showModalInicial, setShowModalInicial] = useState(false);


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

  const [form, setForm] = useState<FormZona>({
    empresa: '',
    filial: '',
    armazem: '',
    inicio: '',
    final: '',
    codigo: '',
    descricao: '',
    status: '',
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
      const resultado = await apiClient.post('/endereco-zona/', form);

      if (resultado.success) {
        alert('✅ Zona cadastrada com sucesso!');
        console.log('Resposta da API:', resultado.data);
      } else {
        alert(`❌ Erro ao cadastrar Zona: ${resultado.error}`);
        console.error('Detalhe do erro:', resultado.detail);
      }
    };


  // Função para limpar o formulário
  function handleCancelar() {
    setForm({
      empresa: '',
      filial: '',
      armazem: '',
      inicio: '',
      final: '',
      codigo: '',
      descricao: '',
      status: '',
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
      maxLength: 2,
      onSearch: () => setShowModalEmpresa(true),
    },
    {
      name: 'filial',
      label: 'Filial',
      value: form.filial,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
      maxLength: 4,
      onSearch: () => {
        if (!form.empresa) {
          alert('Selecione primeiro uma empresa!');
          return;
        }
        setShowModalFilial(true);
      },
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
      name: 'inicio',
      label: 'Inicio',
      value: form.inicio,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'final',
      label: 'Final',
      value: form.final,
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
      name: 'descricao',
      label: 'Descrição',
      value: form.descricao,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'status',
      label: 'Status',
      value: form.status,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
  ];

  return (
    <>
      <Head>
        <title>Cadastro de Zona</title>
      </Head>
      <FormCad
        fields={fields}
        onSubmit={handleSubmit}
        caminho="cadastro > cadastro zona"
      >
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end',marginTop: '1rem'  }}>
        <BotaoPadrao
          label="Cancelar"
          onClick={handleCancelar}
          tipo="vermelho"
        />
        <BotaoPadrao
          label="Salvar"
          type="submit"
          onClick={undefined}
          tipo="verde"
        />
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