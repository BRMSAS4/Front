'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { refreshTokenIfNeeded } from '@/services/auth';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import { addNotification } from '@/components/Notificacao/notification';

import SelectModal from '@/components/GetApi/ModalGet';
import Head from 'next/head';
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
    tipo_pedido: string; // Alterado para tipo_pedido
}

// Definir o tipo Coluna
interface Coluna {
  chave: string;
  titulo: string;
}

const colunasRelatorio: Coluna[] = [
  { chave: 'codigo', titulo: 'Código' },
  { chave: 'descricao', titulo: 'Descrição' },
  { chave: 'status', titulo: 'Status' },
  { chave: 'ativo', titulo: 'Ativo' },
  { chave: 'data_insert', titulo: 'Data de Inserção' },
  { chave: 'data_update', titulo: 'Data de Atualização' },
  { chave: 'empresa', titulo: 'Empresa' },
  { chave: 'filial', titulo: 'Filial' },
  { chave: 'armazem', titulo: 'Armazém' },
  { chave: 'endereco_inicial', titulo: 'Endereço Inicial' },
  { chave: 'endereco_final', titulo: 'Endereço Final' },
];

export default function CadZona() {
  const router = useRouter();
  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});
  
  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [showModalArmazem, setShowModalArmazem] = useState(false);
  //const [empresas, setEmpresas] = useState<Empresa[]>([]);
  //const [filiais, setFiliais] = useState<Filial[]>([]);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [showModalInicial, setShowModalInicial] = useState(false);
  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento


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
    status: true, // Sempre marcado como true
    tipo_pedido: '', // Alterado para tipo_pedido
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
      !form.final || // Campo final agora obrigatório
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
        //('Resposta da API:', resultado.data);

        // Limpa os campos, mantendo empresa e filial
        setForm((prev) => ({
          empresa: prev.empresa,
          filial: prev.filial,
          armazem: '',
          inicio: '',
          final: '',
          codigo: '',
          descricao: '',
          status: true, // Sempre marcado como true
          tipo_pedido: '',
        }));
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
      status: true, // Sempre marcado como true
      tipo_pedido: '', // Alterado para tipo_pedido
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
        <span style={{ fontWeight: 'bold' }}>Armazém *</span>
      ),
      value: form.armazem,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
      maxLength: 16,
      onSearch: () => setShowModalArmazem(true), // Abre o modal para consulta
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
    {
      name: 'tipo_pedido', // Alterado para tipo_pedido
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Tipo Pedido</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.tipo_pedido, // Alterado para tipo_pedido
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
      maxLength: 20,
    },
    {
      name: 'status',
      label: 'Status',
      value: true, // Sempre "ativo"
      onChange: undefined, // Removido para evitar alterações
      type: 'checkbox',
      disabled: true, // Desabilitado para edição
    },
  ];

  // Corrigir a função renderCampo para atender ao tipo esperado
  const renderCampo = (coluna: Coluna, valor: any, item?: any): string | JSX.Element => {
    if (coluna.chave === 'status' || coluna.chave === 'ativo') {
      return valor ? 'Sim' : 'Não';
    }
    if (coluna.chave === 'data_insert' || coluna.chave === 'data_update') {
      return new Date(valor).toLocaleString(); // Formatar datas
    }
    return valor;
  };

  // Definir o estado e a função carregarRelatorio
  const [dadosRelatorio, setDadosRelatorio] = useState<any[]>([]);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const itensPorPagina = 20;

  // Função para carregar os dados do relatório com paginação
  const carregarRelatorio = async (pagina = 1) => {
    if (!form.armazem) {
      addNotification('warning', 'Atenção', 'Por favor, preencha o campo Armazém para consultar o relatório.');
      return;
    }

    setLoading(true); // Indica que o carregamento começou

    try {
      const query = new URLSearchParams();
      if (form.empresa) query.append('empresa', form.empresa);
      if (form.filial) query.append('filial', form.filial);
      if (form.armazem) query.append('armazem', form.armazem);
      query.append('limit', itensPorPagina.toString());
      query.append('offset', ((pagina - 1) * itensPorPagina).toString());

      const resultado = await apiClient.get(`/endereco-zona/?${query.toString()}`);

      if (resultado.success && resultado.data.results) {
        setDadosRelatorio(resultado.data.results);
        setTotalPaginas(Math.ceil(resultado.data.count / itensPorPagina));
        setPaginaAtual(pagina);
      } else {
        setDadosRelatorio([]);
        addNotification('warning', 'Atenção', 'Nenhum dado encontrado para o relatório.');
      }
    } catch (error) {
      console.error('Erro ao carregar relatório:', error);
      addNotification('danger', 'Erro', 'Erro ao carregar relatório de zonas.');
    } finally {
      setLoading(false); // Finaliza o carregamento
    }
  };

   const handleDeletar = async (item: { codigo: string }) => {
    try {
      const endpoint = `/endereco-zona/${item.codigo}/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}`;
      const result = await apiClient.delete(endpoint);

      if (result.success) {
        addNotification('success', 'Sucesso', 'Zona excluída com sucesso!');
        setDadosRelatorio((prev) => prev.filter((d) => d.codigo !== item.codigo));
      } else {
        addNotification('warning', 'Atenção', 'Erro ao excluir a zona.');
      }
    } catch (err) {
      console.error('Erro inesperado ao excluir:', err);
      addNotification('danger', 'Erro inesperado', 'Erro inesperado ao excluir.');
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
      {loading && (
        <div className="d-flex justify-content-center" style={{ marginTop: '1rem' }}>
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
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
        <h2 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>Relatório de Tipos de Endereço</h2>
        <TabelaGenerica
          colunas={colunasRelatorio}
          dados={dadosRelatorio.length > 0 ? dadosRelatorio : [Object.fromEntries(colunasRelatorio.map(col => [col.chave, '']))]}
          desativarEdicao={true}
          desativarExclusao={false}
          apiEndpoint={''}
          onEditar={() => {}}
          onDeletar={handleDeletar}
          renderCampo={renderCampo}
        />
      </div>
      {/* Navegação de páginas */}
      <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center' }}>
        <nav aria-label="Page navigation example">
          <ul className="pagination">
            {/* "Previous" */}
            <li className={`page-item${paginaAtual === 1 ? " disabled" : ""}`}>
              <button
                className="page-link"
                type="button"
                disabled={paginaAtual === 1}
                onClick={() => carregarRelatorio(paginaAtual - 1)}
              >
                Previous
              </button>
            </li>
            {/* Mostra até 5 páginas, ajustando o intervalo conforme necessário */}
            {Array.from({ length: Math.min(5, totalPaginas) }, (_, i) => {
              const page = Math.max(1, paginaAtual - 2) + i;
              if (page > totalPaginas) return null; // Não exibe páginas além do total
              return (
                <li
                  key={page}
                  className={`page-item${paginaAtual === page ? " active" : ""}`}
                >
                  <button
                    className="page-link"
                    type="button"
                    onClick={() => carregarRelatorio(page)}
                  >
                    {page}
                  </button>
                </li>
              );
            })}
            {/* "Next" */}
            <li
              className={`page-item${
                paginaAtual === totalPaginas ? " disabled" : ""
              }`}
            >
              <button
                className="page-link"
                type="button"
                disabled={paginaAtual === totalPaginas}
                onClick={() => carregarRelatorio(paginaAtual + 1)}
              >
                Next
              </button>
            </li>
          </ul>
        </nav>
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
      {showModalArmazem && (
        <SelectModal
          title="Selecionar Armazém"
          url={`http://209.97.151.222:8003/api/v1/armazem/?empresa=${form.empresa}&filial=${form.filial}`} // URL da API para buscar armazéns
          displayField={(item) =>
            `${(item as { codigo: string; descricao: string }).codigo} - ${(item as { codigo: string; descricao: string }).descricao}`
          } // Define como exibir os itens
          onSelect={(armazem: { codigo: string; descricao: string }) => {
            setForm((prev) => ({ ...prev, armazem: armazem.codigo })); // Atualiza o campo com o valor selecionado
            setShowModalArmazem(false); // Fecha o modal
          }}
          onClose={() => setShowModalArmazem(false)} // Fecha o modal
        />
      )}
    </>
  );
}