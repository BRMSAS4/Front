'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { refreshTokenIfNeeded } from '@/services/auth';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import { addNotification } from '@/components/Notificacao/notification';
import TabelaGenerica from '@/components/TabelaGenerica/TabelaGenerica';

import SelectModal from '@/components/GetApi/ModalGet';
import Head from 'next/head';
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
    status: boolean;
    ativo: boolean;
}

export default function CadTpZona() {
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
    ativo: true,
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

    // Validação obrigatória para todos os campos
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
      ativo: true,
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
      onSearch: () => {
        if (!form.empresa) {
          addNotification('warning', 'Atenção', 'Selecione primeiro uma empresa!');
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
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Final</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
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
  ];

  // Definir as colunas do relatório
  const colunasRelatorio = [
    { chave: 'empresa', titulo: 'Empresa' },
    { chave: 'filial', titulo: 'Filial' },
    { chave: 'armazem', titulo: 'Armazém' },
    { chave: 'endereco_inicial', titulo: 'Início' },
    { chave: 'endereco_final', titulo: 'Final' },
    { chave: 'codigo', titulo: 'Código' },
    { chave: 'descricao', titulo: 'Descrição' },
    { chave: 'status', titulo: 'Status', render: (valor: boolean) => (valor ? 'Sim' : 'Não') },
  ];

  // Estado para armazenar os dados do relatório
  const [dadosRelatorio, setDadosRelatorio] = useState<any[]>([]);

  // Função para carregar os dados do relatório
  const carregarRelatorio = async () => {
    try {
      const query = new URLSearchParams();
      if (form.empresa) query.append('empresa', form.empresa);
      if (form.filial) query.append('filial', form.filial);

      const resultado = await apiClient.get(
        `/endereco-zona/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}`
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
        <title>Cadastro Tipo da Zona</title>
      </Head>
        <FormCad
          fields={fields}
          onSubmit={handleSubmit}
          titulo="Cadastro Tipo da Zona"
          caminho="Estoque > cadastro tipo zona"
        >
          {/* Checkboxes lado a lado */}
          <div style={{ display: 'flex', gap: '2rem', marginBottom: '1rem' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="checkbox"
                name="status"
                checked={form.status}
                onChange={handleChange}
              />
              Status
            </label>
            <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <input
                type="checkbox"
                name="ativo"
                checked={form.ativo}
                onChange={handleChange}
              />
              Ativo
            </label>
          </div>
          <div style={{ width: '100%', display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
            <BotaoPadrao label="Cadastrar Zona" type="submit" onClick={undefined} tipo="verde" />
            <BotaoPadrao label="Cancelar" type="button" onClick={handleCancelar} tipo="vermelho" />
          </div>
        </FormCad>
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
              <h2 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>Relatório de Tipos da Zona</h2>
              <TabelaGenerica
                colunas={colunasRelatorio}
                dados={dadosRelatorio.length > 0 ? dadosRelatorio : [Object.fromEntries(colunasRelatorio.map(col => [col.chave, '']))]}
                desativarEdicao={true}
                desativarExclusao={true}
                apiEndpoint={''}
                onEditar={() => {}}
                onDeletar={() => {}}
                //renderCampo={renderCampo}
              />
            </div>
          
    </>
  );
}