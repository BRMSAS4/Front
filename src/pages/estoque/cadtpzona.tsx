'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { refreshTokenIfNeeded } from '@/services/auth';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import { addNotification } from '@/components/Notificacao/notification';
import RelCli from '../relgerais/RelCli';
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
  const [showModalArmazem, setShowModalArmazem] = useState(false);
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

    // Validação obrigatória para os campos necessários
    if (!form.empresa || !form.filial || !form.armazem || !form.codigo) {
      addNotification('warning', 'Campos obrigatórios', 'Os campos Empresa, Filial, Armazém e Zona são obrigatórios!');
      return;
    }

    const payload = {
      empresa: form.empresa,
      filial: form.filial,
      armazem: form.armazem,
      zona: form.codigo, // Campo "zona" mapeado para "codigo"
    };

    try {
      const resultado = await apiClient.post('/endereco-zona/PADRAO/tipo_pedido/', payload);

      if (resultado.success) {
        addNotification('success', 'Sucesso', 'Tipo de Zona cadastrado com sucesso!');
        //('Resposta da API:', resultado.data);
      } else {
        addNotification('danger', 'Erro', `Erro ao cadastrar Tipo de Zona: ${resultado.error}`);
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
      name: 'codigo',
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Zona</span>{' '}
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
    { chave: 'empresa_codigo', titulo: 'Empresa' },
    { chave: 'filial', titulo: 'Filial' },
    { chave: 'armazem', titulo: 'Armazém' },
    { chave: 'pedido_tipo', titulo: 'Tipo de Pedido' },
    { chave: 'zona_separacao', titulo: 'Zona de Separação' },
  ];

  // Estado para armazenar os dados do relatório
  const [dadosRelatorio, setDadosRelatorio] = useState<any[]>([]);

  // Estado para paginação
  const [paginaAtual, setPaginaAtual] = useState(1);
  const itensPorPagina = 20; // Máximo de 20 itens por página

  // Calcula o total de páginas
  const totalPaginas = Math.ceil(dadosRelatorio.length / itensPorPagina);

  // Dados paginados
  const dadosPaginados = dadosRelatorio.slice((paginaAtual - 1) * itensPorPagina, paginaAtual * itensPorPagina);

  // Função para carregar os dados do relatório
  const carregarRelatorio = async () => {
    setLoading(true); // Indica que o carregamento começou

    try {
      const query = new URLSearchParams();
      if (form.empresa) query.append('empresa', form.empresa);
      if (form.filial) query.append('filial', form.filial);
      if (form.armazem) query.append('armazem', form.armazem);

      const resultado = await apiClient.get(
        `/endereco-zona/PADRAO/tipo_pedido/?${query.toString()}`
      );

      if (resultado.success && Array.isArray(resultado.data)) {
        setDadosRelatorio(resultado.data);
      } else {
        addNotification('warning', 'Atenção', 'Nenhum dado encontrado para o relatório.');
      }
    } catch (error) {
      console.error('Erro ao carregar relatório:', error);
      addNotification('danger', 'Erro', 'Erro ao carregar relatório de zonas.');
    } finally {
      setLoading(false); // Finaliza o carregamento
    }
  };

  const handleDeletar = async (item: { zona_separacao: string }) => {
    try {
      const endpoint = `/endereco-zona/${item.zona_separacao}/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}`;
      const result = await apiClient.delete(endpoint);

      if (result.success) {
        addNotification('success', 'Sucesso', 'Zona excluída com sucesso!');
        setDadosRelatorio((prev) => prev.filter((d) => d.zona_separacao !== item.zona_separacao));
      } else {
        addNotification('warning', 'Atenção', 'Erro ao excluir a zona.');
      }
    } catch (err) {
      console.error('Erro inesperado ao excluir:', err);
      addNotification('danger', 'Erro inesperado', 'Erro inesperado ao excluir.');
    }
  };

  const handlePaginaAnterior = () => {
    if (paginaAtual > 1) {
      setPaginaAtual(paginaAtual - 1);
    }
  };

  const handleProximaPagina = () => {
    if (paginaAtual < totalPaginas) {
      setPaginaAtual(paginaAtual + 1);
    }
  };

  const handlePaginaEspecifica = (pagina: number) => {
    if (pagina >= 1 && pagina <= totalPaginas) {
      setPaginaAtual(pagina);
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
        {loading && (
          <div className="d-flex justify-content-center" style={{ marginTop: '1rem' }}>
            <div className="spinner-border" role="status">
              <span className="sr-only">Loading...</span>
            </div>
          </div>
        )}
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
                dados={dadosPaginados.length > 0 ? dadosPaginados : [Object.fromEntries(colunasRelatorio.map(col => [col.chave, '']))]}
                desativarEdicao={true}
                desativarExclusao={true}
                apiEndpoint={''}
                onEditar={() => {}}
                onDeletar={() => {}}
              />

              {/* Mensagem de "Nenhum dado encontrado" */}
              {dadosRelatorio.length === 0 && (
                <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '1rem', color: '#666' }}>
                  Nenhum dado encontrado.
                </div>
              )}

              {/* Paginação */}
              <nav aria-label="Page navigation example" style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center' }}>
                <ul className="pagination">
                  {/* Botão "Previous" */}
                  <li className={`page-item ${paginaAtual === 1 ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={handlePaginaAnterior}>Previous</button>
                  </li>

                  {/* Mostra até 5 páginas, ajustando o intervalo conforme necessário */}
                  {Array.from({ length: Math.min(5, totalPaginas) }, (_, i) => {
                    const startPage = Math.max(1, paginaAtual - 2); // Define o início do intervalo
                    const page = startPage + i;
                    if (page > totalPaginas) return null; // Não exibe páginas além do total
                    return (
                      <li
                        key={page}
                        className={`page-item ${paginaAtual === page ? 'active' : ''}`}
                      >
                        <button className="page-link" onClick={() => handlePaginaEspecifica(page)}>
                          {page}
                        </button>
                      </li>
                    );
                  })}

                  {/* Botão "Next" */}
                  <li className={`page-item ${paginaAtual === totalPaginas ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={handleProximaPagina}>Next</button>
                  </li>
                </ul>
              </nav>
            </div>
    </>
  );
}