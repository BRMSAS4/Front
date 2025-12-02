import { useState, ChangeEvent, FormEvent, useEffect } from 'react';
import { apiClient } from '@/services/api/apiClient';
import TabelaGenerica, { Coluna } from '@/components/TabelaGenerica/TabelaGenerica';
import { addNotification } from '@/components/Notificacao/notification';
import InputForm from '@/components/Form/InputForm';
import SelectModal from '@/components/GetApi/ModalGet';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import * as XLSX from 'xlsx';

export default function RelPicking() {
  const [dados, setDados] = useState<any[]>([]);
  const [empresa, setEmpresa] = useState('');
  const [filial, setFilial] = useState('');
  const [codigo, setCodigo] = useState('');
  const [armazem, setArmazem] = useState('');
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento
  const registrosPorPagina = 20;

  const colunasTabela: Coluna[] = [
    { chave: 'empresa', titulo: 'Empresa' },
    { chave: 'filial', titulo: 'Filial' },
    { chave: 'codigo', titulo: 'Código' },
    { chave: 'ativo', titulo: 'Ativo' },
  ];

  const fetchDados = async (pagina: number = 1) => {
    try {
      if (!empresa || !filial) {
        addNotification('warning', 'Atenção', 'Os campos Empresa e Filial são obrigatórios.');
        return;
      }

      setLoading(true); // Indica que o carregamento começou

      const endpoint = codigo.trim()
        ? `/picking/${codigo}/?empresa=${empresa}&filial=${filial}&armazem=0001&limit=${registrosPorPagina}&offset=${(pagina - 1) * registrosPorPagina}`
        : `/picking/?empresa=${empresa}&filial=${filial}&armazem=0001&limit=${registrosPorPagina}&offset=${(pagina - 1) * registrosPorPagina}`;

      const response = await apiClient.get(endpoint);

      if (response.data) {
        const json: any[] = response.data.results || [];
        setDados(json.map((item: any) => ({
          empresa: item.empresa_codigo,
          filial: item.filial_codigo,
          codigo: item.codigo,
          ativo: item.ativo ? 'Sim' : 'Não',
        })));
        setTotalPaginas(Math.ceil(response.data.count / registrosPorPagina));
      } else {
        addNotification('warning', 'Nenhum dado encontrado', 'Verifique os filtros aplicados.');
      }
    } catch (error) {
      console.error('Erro ao buscar dados:', error);
      addNotification('danger', 'Erro ao buscar dados', 'Verifique o console para mais detalhes.');
    } finally {
      setLoading(false); // Finaliza o carregamento
    }
  };

  const exportarParaExcel = () => {
    if (dados.length === 0) {
      addNotification('warning', 'Atenção', 'Nenhum dado disponível para exportar.');
      return;
    }

    const planilha = XLSX.utils.json_to_sheet(dados);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, planilha, 'Relatório de Picking');
    XLSX.writeFile(workbook, 'relatorio_picking.xlsx');
  };

  const handleInputChange = (setter: React.Dispatch<React.SetStateAction<string>>) => (e: ChangeEvent<HTMLInputElement>) => {
    setter(e.target.value);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    fetchDados();
  };

  const handleEmpresaSelect = (item: any) => {
    setEmpresa(item.codigo);
    setFilial(''); // Limpa o campo filial ao selecionar uma nova empresa
    setShowModalEmpresa(false);
  };

  const handleFilialSelect = (item: any) => {
    setFilial(item.codigo);
    setShowModalFilial(false);
  };

  const renderizarPaginas = () => {
    const paginas = [];
    const maxPaginasVisiveis = 5;
    const inicio = Math.max(1, Math.min(paginaAtual - Math.floor(maxPaginasVisiveis / 2), totalPaginas - maxPaginasVisiveis + 1));
    const fim = Math.min(totalPaginas, inicio + maxPaginasVisiveis - 1);

    for (let i = inicio; i <= fim; i++) {
      paginas.push(
        <li key={i} className={`page-item ${paginaAtual === i ? 'active' : ''}`}>
          <button className="page-link" onClick={() => fetchDados(i)}>
            {i}
          </button>
        </li>
      );
    }

    if (inicio > 1) {
      paginas.unshift(
        <li key="inicio" className="page-item">
          <button className="page-link" onClick={() => fetchDados(1)}>
            1
          </button>
        </li>,
        <li key="inicio-ellipsis" className="page-item disabled">
          <span className="page-link">...</span>
        </li>
      );
    }

    if (fim < totalPaginas) {
      if (fim < totalPaginas - 1) {
        paginas.push(
          <li key="fim-ellipsis" className="page-item disabled">
            <span className="page-link">...</span>
          </li>
        );
      }
      paginas.push(
        <li key="fim" className="page-item">
          <button className="page-link" onClick={() => fetchDados(totalPaginas)}>
            {totalPaginas}
          </button>
        </li>
      );
    }

    return paginas;
  };

  useEffect(() => {
    const carregarEmpresaFilial = async () => {
      try {
        const empresaResponse = await apiClient.get('/empresa/');
        if (empresaResponse.data && empresaResponse.data.results.length > 0) {
          const primeiraEmpresa = empresaResponse.data.results[0];
          setEmpresa(primeiraEmpresa.codigo);
        }
      } catch (error) {
        console.error('Erro ao carregar empresa:', error);
        addNotification('danger', 'Erro', 'Erro ao carregar empresa.');
      }
    };

    carregarEmpresaFilial();
  }, []);

  useEffect(() => {
    const carregarFilial = async () => {
      if (!empresa) return;

      try {
        const filialResponse = await apiClient.get(`/filial/?empresa=${empresa}`);
        if (filialResponse.data && filialResponse.data.results.length > 0) {
          const primeiraFilial = filialResponse.data.results[0];
          setFilial(primeiraFilial.codigo);
        } else {
          setFilial('');
          addNotification('warning', 'Atenção', 'Nenhuma filial encontrada para a empresa selecionada.');
        }
      } catch (error) {
        console.error('Erro ao carregar filial:', error);
        addNotification('danger', 'Erro', 'Erro ao carregar filial.');
      }
    };

    carregarFilial();
  }, [empresa]);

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
        fontFamily: 'Arial, sans-serif'
      }}
    >
      <h1 style={{
        fontSize: '2rem',
        fontWeight: 'bold',
        color: '#050505',
        marginBottom: '2rem',
        letterSpacing: 1,
        textShadow: '0 2px 8px #1976d222'
      }}>
        Relatório de Picking
      </h1>

      <div style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '0.5rem',
        background: '#fff',
        borderRadius: '12px',
        boxShadow: '0 2px 12px #0001',
        padding: '1rem',
        alignItems: 'flex-start'
      }}>
        <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <InputForm
            label="Empresa"
            name="empresa"
            value={empresa}
            onChange={(e) => setEmpresa(e.target.value)}
            maxLength={2}
            onSearch={() => setShowModalEmpresa(true)}
            placeholder="Digite ou selecione a empresa"
          />
          {showModalEmpresa && (
            <SelectModal
              title="Selecionar Empresa"
              url="http://209.97.151.222:8003/api/v1/empresa/"
              displayField={(item: any) => `${item.codigo} - ${item.nome}`}
              onSelect={(item) => {
                setEmpresa(item.codigo);
                setFilial(""); // Limpa o campo filial ao selecionar nova empresa
                setShowModalEmpresa(false);
              }}
              onClose={() => setShowModalEmpresa(false)}
            />
          )}

          <InputForm
            label="Filial"
            name="filial"
            value={filial}
            onChange={(e) => setFilial(e.target.value)}
            maxLength={4}
            onSearch={() => {
              if (!empresa) {
                addNotification("warning", "Atenção", "Selecione primeiro uma empresa!");
                return;
              }
              setShowModalFilial(true);
            }}
            placeholder="Digite ou selecione a filial"
          />
          {showModalFilial && (
            <SelectModal
              title="Selecionar Filial"
              url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${empresa}`}
              displayField={(item: any) => `${item.codigo} - ${item.nome}`}
              onSelect={(item) => {
                setFilial(item.codigo);
                setShowModalFilial(false);
              }}
              onClose={() => setShowModalFilial(false)}
            />
          )}
          <InputForm
                      label="Armazém"
                      name="armazem"
                      value={armazem}
                      onChange={handleInputChange(setArmazem)}
                      maxLength={4}
                      placeholder="Digite o armazém"
                      flex={1}
                      style={undefined}
                      estiloColunas={undefined}
                      onSearch={() => {}}
                    />
          <InputForm
                      label="Código"
                      name="codigo"
                      value={codigo}
                      onChange={handleInputChange(setCodigo)}
                      maxLength={10}
                      placeholder="Digite o código"
                      flex={1} style={undefined} estiloColunas={undefined} onSearch={undefined}          />

          
        </div>
        <div style={{
          display: 'flex',
          gap: '0.5rem',
        }}>
          <BotaoPadrao type="submit" label="Consultar" tipo='verde' onClick={undefined} />
          <BotaoPadrao type="button" label="Exportar Excel" onClick={exportarParaExcel} />
        </div>
      </div>

      <div style={{
        marginTop: '1rem',
        overflowX: 'auto',
        background: '#fff',
        borderRadius: '12px',
        boxShadow: '0 2px 12px #0001',
        padding: '1rem'
      }}>
      {loading && (
        <div className="d-flex justify-content-center" style={{ marginTop: '1rem' }}>
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      )}
        <TabelaGenerica
                  colunas={colunasTabela}
                  dados={dados}
                  desativarEdicao={true}
                  desativarExclusao={true}
                  apiEndpoint="/picking/"
                  habilitarImpressao={false}
                  onEditar={() => {}}
                  onDeletar={() => {}}
                  camposNaoEditaveis={["codigo", "empresa_codigo", "filial_codigo"]}
        />
        <nav aria-label="Page navigation example" style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
          <ul className="pagination">
            <li className={`page-item ${paginaAtual === 1 ? 'disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => fetchDados(paginaAtual - 1)}
                disabled={paginaAtual === 1}
              >
                Previous
              </button>
            </li>
            {renderizarPaginas()}
            <li className={`page-item ${paginaAtual === totalPaginas ? 'disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => fetchDados(paginaAtual + 1)}
                disabled={paginaAtual === totalPaginas}
              >
                Próxima
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </form>
  );
}
