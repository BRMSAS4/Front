'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { refreshTokenIfNeeded } from '@/services/auth';
import { apiGet } from '@/services/api/apiGet';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import { addNotification } from '@/components/Notificacao/notification';

import SelectModal from '@/components/GetApi/ModalGet';
import Head from 'next/head';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import FormCad from '@/components/Form/FormCad';
import TabelaGenerica from '@/components/TabelaGenerica/TabelaGenerica';
import React from 'react';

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
    status: boolean;
}

// Definir o tipo Coluna
interface Coluna {
  chave: string;
  titulo: string;
}

const colunasRelatorio: Coluna[] = [
  { chave: 'empresa', titulo: 'Empresa' },
  { chave: 'filial', titulo: 'Filial' },
  { chave: 'codigo', titulo: 'Código' },
  { chave: 'descricao', titulo: 'Descrição' },
  { chave: 'ativo', titulo: 'Ativo' },
  { chave: 'fixo', titulo: 'Fixo' },
];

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
    status: true,
  });

    const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked, maxLength } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    setLimiteAtingido(prev => ({
      ...prev,
      [name]: maxLength !== -1 && value.length >= maxLength,
    }));
  };
  
  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Validação obrigatória para todos os campos exceto status
    if (
      !form.empresa ||
      !form.filial ||
      !form.armazem ||
      !form.inicio ||
      !form.final ||
      !form.codigo ||
      !form.descricao
    ) {
      addNotification('warning', 'Campos obrigatórios', 'Todos os campos são obrigatórios!');
      return;
    }

    const token = localStorage.getItem('accessToken');
    const headers = {
      'Content-Type': 'application/json',
      Authorization: `Bearer ${token}`,
    };

    try {
      const resultado = await apiClient.post('/endereco-zona/', form);

      if (resultado.success) {
        addNotification('success', 'Sucesso', 'Zona cadastrada com sucesso!');
        console.log('Resposta da API:', resultado.data);
      } else {
        addNotification('danger', 'Erro', `Erro ao cadastrar Zona: ${resultado.error}`);
        console.error('Detalhe do erro:', resultado.detail);
      }
    } catch (error) {
      console.error('Erro ao enviar os dados:', error);
      addNotification('danger', 'Erro', 'Erro ao enviar os dados. Verifique o console para mais detalhes.');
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
      status: true,
    });
  }

  // Campos para o FormCad
  const fields = [
    {
      name: 'empresa',
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Empresa</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.empresa,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
      maxLength: 2,
      onSearch: () => setShowModalEmpresa(true),
    },
    {
      name: 'filial',
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Filial</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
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
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Armazém</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.armazem,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'inicio',
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Início</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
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
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Código</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.codigo,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'descricao',
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Descrição</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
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
      type: 'checkbox',
    },
  ];

  // Corrigir a função renderCampo para atender ao tipo esperado
  const renderCampo = (coluna: Coluna, valor: any, item?: any): string | JSX.Element => {
    if (coluna.chave === 'ativo' || coluna.chave === 'fixo') {
      return valor ? 'Sim' : 'Não';
    }
    return valor;
  };

  // Definir o estado e a função carregarRelatorio
  const [dadosRelatorio, setDadosRelatorio] = useState<any[]>([]);

  const carregarRelatorio = async () => {
    try {
      const query = new URLSearchParams();
      if (form.empresa) query.append('empresa', form.empresa);
      if (form.filial) query.append('filial', form.filial);

      const resultado = await apiClient.get(
        `/endereco-zona/?${query.toString()}`
      );

      if (resultado.success && resultado.data.results) {
        setDadosRelatorio(resultado.data.results);
      } else {
        addNotification('warning', 'Atenção', 'Nenhum dado encontrado para o relatório.');
      }
    } catch (error) {
      console.error('Erro ao carregar relatório:', error);
      addNotification('danger', 'Erro', 'Erro ao carregar relatório de zonas.');
    }
  };

  return (
    <>
      <Head>
        <title>Cadastro de Zona</title>
      </Head>
      <FormCad
        fields={fields}
        onSubmit={handleSubmit}
        titulo="Cadastro da Zona"
        caminho="cadastro > cadastro zona"
      >
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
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
      {/* Botão de consulta */}
      <div style={{ marginTop: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <BotaoPadrao
            label="Filtrar"
            onClick={carregarRelatorio}
            tipo="verde"
          />
        </div>
      </div>
      
      {/* Relatório de tipos de endereço */}
      <div style={{ marginTop: '1rem' }}>
        <h2 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>Relatório de Tipos de Endereço</h2>
        <TabelaGenerica
          colunas={colunasRelatorio}
          dados={dadosRelatorio.length > 0 ? dadosRelatorio : [Object.fromEntries(colunasRelatorio.map(col => [col.chave, '']))]}
          desativarEdicao={true}
          desativarExclusao={true}
          apiEndpoint={''}
          onEditar={() => {}}
          onDeletar={() => {}}
          renderCampo={renderCampo}
        />
      </div>
      {/* Modais de seleção fora do FormCad para não quebrar o layout */}
      {showModalEmpresa && (
        <SelectModal
          title="Selecionar Empresa"
          url="http://209.97.151.222:8003/api/v1/empresa/"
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
          url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${form.empresa}`}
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