'use client';
import React, { useEffect, useState, FormEvent } from 'react';
import { apiClient } from '@/services/api/apiClient';
import { format } from 'date-fns';
import { addNotification } from '@/components/Notificacao/notification';
import { FaSearch } from 'react-icons/fa';
import { useUserContext } from '@/contexts/UserContext';
import { apiGet } from '@/services/api/apiGet';

import TabelaGenerica, { Coluna } from '@/components/TabelaGenerica/TabelaGenerica';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import SelectModal from '@/components/GetApi/ModalGet';


interface Dado {
  id: number;
  ordem: string;
  transportadora: string;
  usuario_romaneio: string | null;
  usuario_expedicao: string | null;
  romaneio: string | null;
  item: number | null;
  observacao: string;
  saida: string | null;
  ativo: boolean;
  data_insert: string;
  data_update: string;
}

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

const RelExpedicao: React.FC = () => {
  const [dados, setDados] = useState<Dado[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const registrosPorPagina = 20;

  const [filtroOrdem, setFiltroOrdem] = useState('');
  const [filtroRomaneio, setFiltroRomaneio] = useState('');

  const colunasTabela: Coluna[] = [
    { chave: 'ordem', titulo: 'Ordem' },
    //{ chave: 'empresa', titulo: 'Empresa' },
    //{ chave: 'filial', titulo: 'Filial' },
    { chave: 'transportadora', titulo: 'Transportadora' },
    { chave: 'usuario_romaneio', titulo: 'Usuário Romaneio' },
    { chave: 'usuario_expedicao', titulo: 'Usuário Expedição' },
    { chave: 'romaneio', titulo: 'Romaneio' },
    { chave: 'item', titulo: 'Item' },
    { chave: 'observacao', titulo: 'Observação' },
    { chave: 'saida', titulo: 'Saída' },
    { chave: 'ativo', titulo: 'Ativo' },
    { chave: 'data_insert', titulo: 'Data Inclusão' },
    { chave: 'data_update', titulo: 'Data Edição' },
  ];

  const formatarData = (data: string | null): string => {
    if (!data) return '-';
    const parsedDate = new Date(data);
    if (isNaN(parsedDate.getTime())) return data;
    return format(parsedDate, 'dd/MM/yyyy HH:mm:ss');
  };

  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [empresa, setEmpresa] = useState<string>(empresaSelecionada);
  const [filial, setFilial] = useState<string>(filialSelecionada);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [showModalTransportadora, setShowModalTransportadora] = useState(false);
  const [showModalConsulta, setShowModalConsulta] = useState(false);

  const [form, setForm] = useState({
    empresa: empresaSelecionada,
    filial: filialSelecionada,
  });

  const [ordensSelecionadas, setOrdensSelecionadas] = useState<string[]>([]);
  const [isNavigating, setIsNavigating] = useState(false);

  const [campoTransportadora, setCampoTransportadora] = useState('');
  const [campoConsulta, setCampoConsulta] = useState<string | null>(null);
  const [urlConsulta, setUrlConsulta] = useState<string>('');
  const [displayFieldConsulta, setDisplayFieldConsulta] = useState<(item: any) => string>(() => (item) => '');

  // Removido controle de paginação

  const handleConsulta = async (paginaAtual: number = 1) => {
    setLoading(true); // Indica que o carregamento começou
    try {
      if (!empresa || !filial) {
        addNotification('warning', 'Atenção', 'Preencha os campos de empresa e filial para consultar.');
        setLoading(false);
        return;
      }
      const offset = (paginaAtual - 1) * registrosPorPagina;
      const endpoint = `/expedicao/?empresa=${empresa}&filial=${filial}&ordem=${filtroOrdem}&romaneio=${filtroRomaneio}&offset=${offset}&limit=${registrosPorPagina}`;
      const resultado = await apiClient.get(endpoint);

      if (!resultado.success) {
        if (resultado.error) {
          if (resultado.error.status === 404) {
            addNotification('danger', 'Erro', '❌ Registro não encontrado.');
          } else {
            addNotification('danger', 'Erro na consulta', `❌ Erro na consulta: ${resultado.error.message || 'Erro desconhecido'}`);
          }
        }
        return;
      }

      let json: Dado[] = resultado.data.results;

      if (!Array.isArray(json)) {
        addNotification('danger', 'Erro', 'A resposta da API não é um array.');
        addNotification('danger', 'Resposta inesperada da API:', JSON.stringify(json));
        return;
      }

      json = json.map(item => ({
        ...item,
        data_insert: formatarData(String(item.data_insert)),
        data_update: formatarData(String(item.data_update)),
        saida: formatarData(item.saida),
      }));

      setDados(json);
      setPaginaAtual(paginaAtual);
      setTotalPaginas(Math.ceil(resultado.data.count / registrosPorPagina));
    } catch (error) {
      console.error('Erro ao buscar dados:', error);
      addNotification('danger', 'Erro ao buscar dados', 'Verifique o console para mais detalhes.');
    } finally {
      setLoading(false); // Finaliza o carregamento
      setIsNavigating(false); // Finaliza a navegação
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isNavigating) {
      handleConsulta();
    }
  };
  
  const handlePaginaAnterior = () => {
    if (paginaAtual > 1) {
      setIsNavigating(true);
      handleConsulta(paginaAtual - 1);
    }
  };
  const handleProximaPagina = () => {
    if (paginaAtual < totalPaginas) {
      setIsNavigating(true);
      handleConsulta(paginaAtual + 1);
    }
  };

  const handlePaginaEspecifica = (pagina: number) => {
    if (pagina >= 1 && pagina <= totalPaginas) {
      setIsNavigating(true);
      handleConsulta(pagina);
    }
  };

  // Removido controle de página

  const handleCheckboxChange = async (ordem: string, romaneio: string | null) => {
    setOrdensSelecionadas((prev) => {
      const novaSelecao = prev.includes(ordem)
        ? prev.filter((o) => o !== ordem) // Remove a ordem se já estiver selecionada
        : [...prev, ordem]; // Adiciona a ordem se não estiver selecionada

      // Se o romaneio existir, adiciona todas as ordens com o mesmo romaneio
      if (romaneio) {
        const ordensMesmoRomaneio = dados
          .filter((item) => item.romaneio === romaneio)
          .map((item) => item.ordem);

        return novaSelecao.includes(ordem)
          ? Array.from(new Set([...novaSelecao, ...ordensMesmoRomaneio]))
          : novaSelecao.filter((o) => !ordensMesmoRomaneio.includes(o));
      }

      return novaSelecao;
    });

    // Envia os dados no formato especificado
    if (romaneio) {
      const payload = {
        empresa,
        filial,
        romaneio,
        transportadora: dados.find((item) => item.ordem === ordem)?.transportadora,
      };

      try {
        const response = await apiClient.post('', payload);//remover
        if (!response.success) {
          if (response.error) {
            addNotification('danger', 'Erro ao enviar os dados', response.error);
          } else {
            addNotification('danger', 'Erro ao enviar os dados', 'resposta sem sucesso.');
          }
        }
      } catch (err) {
        addNotification('danger', 'Erro ao enviar os dados', err);
      }
    }
  };

  
    const handleAlterar = async (itemEditado: Dado) => {
      const dadosPatch: any = {};
      const registroOriginal = dados.find(d => d.id === itemEditado.id);

      (['observacao', 'romaneio', 'transportadora'] as const).forEach((key) => {
        if (!registroOriginal) return;
        if (itemEditado[key] !== registroOriginal[key]) {
          dadosPatch[key] = itemEditado[key]; // Adiciona apenas o campo alterado
        }
      });

      try {
        const endpoint = `/expedicao/${itemEditado.id}/?empresa=${empresa}&filial=${filial}&romaneio=${itemEditado.romaneio}`;
        const result = await apiClient.patch(endpoint, dadosPatch); // Envia apenas os campos alterados

        if (result.success) {
          //alert('Alteração enviada com sucesso!');
          const updatedItem = await apiClient.get(endpoint);
          if (updatedItem.success) {
            const itemTratado = {
              ...updatedItem.data,
              data_insert: formatarData(String(updatedItem.data.data_insert)),
              data_update: formatarData(String(updatedItem.data.data_update)),
              ativo: updatedItem.data.ativo ? 'Sim' : 'Não',
              saida: formatarData(updatedItem.data.saida),
            };
            setDados(prev => prev.map(d => d.id === itemEditado.id ? itemTratado : d));
          }
        } else {
          addNotification('danger', 'Erro ao enviar alteração', String(result?.error || 'Erro desconhecido'));
        }
      } catch (err) {
        console.error('Erro inesperado ao enviar alteração:', err);
        addNotification('danger', 'Erro inesperado ao enviar alteração', String(err));
      }
    };

  const baixarRomaneio = async () => {
    if (ordensSelecionadas.length === 0) {
      addNotification('warning', 'Atenção', 'Selecione pelo menos uma ordem para baixar o romaneio.');
      return;
    }

    const primeiroItem = dados.find((item) => item.ordem === ordensSelecionadas[0]);

    if (!primeiroItem) {
      addNotification('danger', 'Erro', 'Erro ao localizar os dados do primeiro item selecionado.');
      return;
    }

    const payload = {
      empresa,
      filial,
      romaneio: primeiroItem.romaneio,
      transportadora: primeiroItem.transportadora,
    };

    const confirmar = window.confirm('Essa ação é irreversível. Deseja continuar?');
    if (!confirmar) return;

    try {
      const response = await apiClient.post('/expedicao/baixa/', payload);

      if (response.success) {
        addNotification('success', 'Sucesso', 'Romaneio baixado com sucesso!');
        handleConsulta()
      } else {
        addNotification('danger', 'Erro', 'Erro ao baixar o romaneio.');
      }
    } catch (err) {
      console.error('Erro ao baixar o romaneio:', err);
      addNotification('danger', 'Erro inesperado ao baixar o romaneio', String(err));
    }
  };

  // useEffect para resetar para página 1 ao mudar filtros/empresa/filial
  // useEffect para buscar dados ao mudar filtros/empresa/filial
  useEffect(() => {
    if (empresa && filial) {
      handleConsulta();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empresa, filial, filtroOrdem, filtroRomaneio]);
  
  const abrirConsulta = (campo: string, url: string, displayField: (item: any) => string) => {
		setCampoConsulta(campo);
		setUrlConsulta(url);
		setDisplayFieldConsulta(() => displayField);
		setShowModalConsulta(true);
	};

	const handleSelecionarConsulta = (valor: any) => {
		if (campoConsulta) {
			setForm((prev) => ({ ...prev, [campoConsulta]: valor }));
		}
		setShowModalConsulta(false);
	};

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        padding: '2rem',
        gap: '1rem',
        color: '#1a1a1a',
        background: 'linear-gradient(90deg, #f5f7fa 0%, #c3cfe2 100%)',
        minHeight: '100vh',
        fontFamily: 'Arial, sans-serif',
      }}
    >
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', color: '#000', marginBottom: '2rem' }}>
        Relatório Expedição
      </h1>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <InputForm
          label={<span style={{ fontWeight: 'bold' }}>Empresa <span style={{ color: 'red' }}>*</span></span>}
          name="empresa"
          value={empresa}
          onChange={() => {}}
          maxLength={2}
          onSearch={() => setShowModalEmpresa(true)}
          flex={undefined}
          placeholder={undefined}
          style={undefined}
          estiloColunas={undefined}
        />
        {showModalEmpresa && (
          <SelectModal
            title="Selecionar Empresa"
            url="http://209.97.151.222:8003/api/v1/empresa/"
            displayField={(item: { codigo: string; nome_fantasia: string }) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(empresaSelecionada: { codigo: string }) => {
              setEmpresa(empresaSelecionada.codigo);
              setFilial('');
              setShowModalEmpresa(false);
            }}
            onClose={() => setShowModalEmpresa(false)}
          />
        )}

        <InputForm
          label={<span style={{ fontWeight: 'bold' }}>Filial <span style={{ color: 'red' }}>*</span></span>}
          name="filial"
          value={filial}
          onChange={() => {}}
          maxLength={4}
          onSearch={() => {
            if (!empresa) {
              alert('Selecione primeiro uma empresa!');
              return;
            }
            setShowModalFilial(true);
          }}
          flex={undefined}
          placeholder={undefined}
          style={undefined}
          estiloColunas={undefined}
        />
        {showModalFilial && (
          <SelectModal
            title="Selecionar Filial"
            url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${empresa}`}
            displayField={(item: { codigo: string; nome_fantasia: string }) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(filialSelecionada: { codigo: string }) => {
              setFilial(filialSelecionada.codigo);
              setShowModalFilial(false);
            }}
            onClose={() => setShowModalFilial(false)}
          />
        )}

        <InputForm
          label="Ordem"
          name="filtroOrdem"
          value={filtroOrdem}
          onChange={(e: { target: { value: React.SetStateAction<string>; }; }) => setFiltroOrdem(e.target.value)}
          maxLength={10}
          flex={undefined}
          placeholder={undefined}
          style={undefined}
          estiloColunas={undefined}
          onSearch={undefined}
        />
        <InputForm
          label="Romaneio"
          name="filtroRomaneio"
          value={filtroRomaneio}
          onChange={(e: { target: { value: React.SetStateAction<string>; }; }) => setFiltroRomaneio(e.target.value)}
          maxLength={20}
          flex={undefined}
          placeholder={undefined}
          style={undefined}
          estiloColunas={undefined}
          onSearch={undefined}
        />
        <BotaoPadrao type="submit" label="Consultar" onClick={undefined} tipo='verde' />
        <BotaoPadrao type="button" label="Realiza Baixa" onClick={baixarRomaneio} tipo='vermelho' />

        <div
              style={{
                marginTop: '1rem',
                padding: '0.5rem', // diminui o padding
                background: '#f8f9fa',
                borderRadius: '8px',
                maxWidth: '350px', // define largura máxima
                fontSize: '0.95rem', // diminui a fonte
                top: '10px',
              }}
            >
              <h4 style={{ marginBottom: '0.5rem', fontSize: '1rem' }}>Legenda:</h4>
                <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                  <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                    <div style={{ width: '16px', height: '16px', background: '#d4edda', borderRadius: '4px' }}></div>
                    <span style={{ fontSize: '0.95rem' }}>Verde: Saída Concluída.</span>
                  </li>
                   <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                    <div style={{ width: '16px', height: '16px', background: '#fff3cd', borderRadius: '4px' }}></div>
                    <span style={{ fontSize: '0.95rem' }}>Amarelo: Baixa do Romaneio Pendente.</span>
                  </li>
                  <li style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.3rem' }}>
                    <div style={{ width: '16px', height: '16px', background: '#f8d7da', borderRadius: '4px' }}></div>
                    <span style={{ fontSize: '0.95rem' }}>Vermelho: Conferência Pendente.</span>
                  </li>
                </ul>
            </div>
        </div>
      
      {error && <div style={{ color: 'red' }}>{error}</div>}
      {loading && (
        <div className="d-flex justify-content-center" style={{ marginTop: '1rem' }}>
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      )}
      <div style={{ marginTop: '1rem', overflowX: 'auto', background: '#fff', borderRadius: '12px', padding: '1rem' }}>
        <TabelaGenerica
          colunas={[
            { chave: 'selecionar', titulo: 'Selecionar' },
            ...colunasTabela,
          ]}
          dados={dados.map((item) => {
            let backgroundColor = "#f8d7da"; // padrão

            if (item.saida && item.usuario_expedicao && item.romaneio) {
              backgroundColor = "#d4edda"} ; // verde: tem saída

          if (!item.transportadora && item.romaneio ) {
              backgroundColor = "#fff3cd"}; // amarelo: tem romaneio, sem saída

          if (!item.transportadora && !item.romaneio) {
              backgroundColor = "#f8d7da"; // vermelho: sem romaneio
          }

            return {
              ...item,
              selecionar: (
                <div style={{ display: 'flex', justifyContent: 'center' }}>
                  <input
                    type="checkbox"
                    checked={ordensSelecionadas.includes(item.ordem)}
                    onChange={() => handleCheckboxChange(item.ordem, item.romaneio)} />
                </div>
              ),
              _style: { backgroundColor }, // estilo aplicado na linha
            };
          })}
          onEditar={(itemEditado) => handleAlterar(itemEditado)}
          camposNaoEditaveis={['ordem', 'selecionar', 'ativo', 'data_insert', 'data_update', 'item', 'saida', 'empresa', 'filial']}
          desativarEdicao={false}
          desativarExclusao={true}
          apiEndpoint={'http://209.97.151.222:8003/api/v1'} // Corrigido o endpoint para transportadora
          empresa={empresaSelecionada} // Empresa padrão
          filial={filialSelecionada} // Filial padrão
          onDeletar={function (item: any): void {
            throw new Error('Function not implemented.');
          } }        />
        {/* Paginação  */}
        <nav aria-label="Page navigation example" style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center' }}>
          <ul className="pagination">
            <li className={`page-item ${paginaAtual === 1 ? 'disabled' : ''}`}>
              <button className="page-link" onClick={handlePaginaAnterior}>Previous</button>
            </li>

            {Array.from({ length: Math.min(5, totalPaginas) }, (_, index) => {
              const startPage = Math.max(1, paginaAtual - 2); // Define o início do intervalo
              const page = startPage + index;
              if (page > totalPaginas) return null; // Não exibe páginas além do total
              return (
                <li key={page} className={`page-item ${paginaAtual === page ? 'active' : ''}`}>
                  <button className="page-link" onClick={() => handlePaginaEspecifica(page)}>{page}</button>
                </li>
              );
            })}

            <li className={`page-item ${paginaAtual === totalPaginas ? 'disabled' : ''}`}>
              <button className="page-link" onClick={handleProximaPagina}>Próxima</button>
            </li>
          </ul>
        </nav>
      </div>
  
    </form>
  );
};

export default RelExpedicao;
