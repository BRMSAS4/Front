import { useState, useEffect, SetStateAction } from 'react';
import { apiClient } from '@/services/api/apiClient';
import TabelaGenerica, { Coluna } from '@/components/TabelaGenerica/TabelaGenerica';
import { addNotification } from '@/components/Notificacao/notification';
import { useUserContext } from '@/contexts/UserContext';

import InputForm from '@/components/Form/InputForm';
import SelectModal from '@/components/GetApi/ModalGet';
import BotaoPadrao from '@/components/Button/BotaoPadrao';

import * as XLSX from 'xlsx';

// Tipos para Empresa e Filial
type Empresa = {
  codigo: string;
  nome_fantasia: string;
};

type Filial = {
  codigo: string;
  nome_fantasia: string;
};

export default function RelPallet() {
  const [dados, setDados] = useState<any[]>([]);
  const [empresa, setEmpresa] = useState('');
  const [filial, setFilial] = useState('');
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [numero, setNumero] = useState(''); // Estado para o número do pallet
  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento
  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [form, setForm] = useState({
    empresa: empresaSelecionada,
    filial: filialSelecionada,
    uz: ''
  });

  const [paginaAtual, setPaginaAtual] = useState(1); // Estado para a página atual
  const itensPorPagina = 20; // Máximo de 20 itens por página
//////////////////////////////
  const colunasTabela: Coluna[] = [
    { chave: 'empresa', titulo: 'Empresa' },
    { chave: 'filial', titulo: 'Filial' },
    { chave: 'numero', titulo: 'Número' },
    { chave: 'ativo', titulo: 'Ativo' },
    { chave: 'os', titulo: 'OS' },
  ];

  const fetchDados = async () => {
    setLoading(true); // Indica que o carregamento começou

    try {
      let endpoint = `/pallet-separacao/?empresa=${empresa}&filial=${filial}`;
      if (numero.trim()) {
        endpoint += `&numero=${numero}`; // Adiciona o filtro pelo número do pallet
      }

      const response = await apiClient.get(endpoint);
      if (response.data && response.data.results) {
        const mappedData = response.data.results.map((item: any) => {
          item.ativo = item.ativo ? 'Sim' : 'Não';
          item.metodo = 'pallet_separacao'; // Adiciona o campo metodo diretamente ao objeto item
          return item;
        });

        // Ordena os dados pela coluna "numero" do menor para o maior
        mappedData.sort((a: any, b: any) => a.numero - b.numero);

        setDados(mappedData);
        setPaginaAtual(1); // Reinicia para a primeira página ao buscar novos dados
      } else if (response.data && response.data.saldo) {
        // Caso o endpoint retorne o saldo detalhado
        const palletDetalhado = {
          ...response.data,
          saldo: response.data.saldo.map((produto: any) => ({
            produto_codigo: produto.produto_codigo,
            descricao: produto.descricao,
            quantidade: produto.quantidade,
          })),
        };
        setDados([palletDetalhado]);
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
    XLSX.utils.book_append_sheet(workbook, planilha, 'Relatório de Pallets');
    XLSX.writeFile(workbook, 'relatorio_pallets.xlsx');
  };

  // Dados paginados
  const totalPaginas = Math.ceil(dados.length / itensPorPagina);
  const dadosPaginados = dados.slice((paginaAtual - 1) * itensPorPagina, paginaAtual * itensPorPagina);

  useEffect(() => {
    const carregarEmpresaFilial = async () => {
      try {
        const empresaResponse = await apiClient.get('/empresa/');
        if (empresaResponse.data && empresaResponse.data.results.length > 0) {
          const primeiraEmpresa = empresaResponse.data.results[0];
          setEmpresa(primeiraEmpresa.codigo);
        }

        if (empresa) {
          const filialResponse = await apiClient.get(`/filial/?empresa=${empresa}`);
          if (filialResponse.data && filialResponse.data.results.length > 0) {
            const primeiraFilial = filialResponse.data.results[0];
            setFilial(primeiraFilial.codigo);
          }
        }
      } catch (error) {
        console.error('Erro ao carregar empresa e filial:', error);
        addNotification('danger', 'Erro', 'Erro ao carregar empresa e filial.');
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
    <div style={{ padding: '2rem' }}>
      <h1>Relatório de Pallets</h1>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
        <InputForm
          label={<span><b>Empresa *</b></span>}
          name="empresa"
          value={empresa}
          onChange={(e: { target: { value: SetStateAction<string>; }; }) => setEmpresa(e.target.value)}
          maxLength={2}
          onSearch={() => setShowModalEmpresa(true)}
          placeholder="Digite ou selecione a empresa"
          style={{ fontSize: "0.8rem", padding: "4px", width: "150px" }} flex={undefined} estiloColunas={undefined}        />
        {showModalEmpresa && (
          <SelectModal
            title="Selecionar Empresa"
            url="http://209.97.151.222:8003/api/v1/empresa/"
            displayField={(item: Empresa) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(empresa: Empresa) => {
              setEmpresa(empresa.codigo);
              setFilial(''); // Limpa a filial ao selecionar uma nova empresa
              setShowModalEmpresa(false);
            }}
            onClose={() => setShowModalEmpresa(false)}
          />
        )}

        <InputForm
          label={<span><b>Filial *</b></span>}
          name="filial"
          value={filial}
          onChange={(e: { target: { value: SetStateAction<string>; }; }) => setFilial(e.target.value)}
          maxLength={4}
          onSearch={() => {
            if (!empresa) {
              addNotification('warning', 'Atenção', 'Selecione primeiro uma empresa!');
              return;
            }
            setShowModalFilial(true);
          } }
          placeholder="Digite ou selecione a filial"
          style={{ fontSize: "0.8rem", padding: "4px", width: "150px" }} flex={undefined} estiloColunas={undefined}        />
        {showModalFilial && (
          <SelectModal
            title="Selecionar Filial"
            url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${empresa}`}
            displayField={(item: Filial) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(filial: Filial) => {
              setFilial(filial.codigo);
              setShowModalFilial(false);
            }}
            onClose={() => setShowModalFilial(false)}
          />
        )}

        <InputForm
          label="Número do Pallet"
          name="numero"
          value={numero}
          onChange={(e: { target: { value: SetStateAction<string>; }; }) => setNumero(e.target.value)} // Atualiza o estado do número do pallet
          maxLength={10}
          placeholder="Digite o número do pallet"
          flex={undefined}
          style={undefined}
          estiloColunas={undefined} onSearch={undefined}        />
      </div>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
        <BotaoPadrao
          label="Consultar"
          onClick={fetchDados}
          tipo="verde"
        />
        <BotaoPadrao
          label="Exportar Excel"
          onClick={exportarParaExcel}
        />
      </div>
      {loading && (
        <div className="d-flex justify-content-center" style={{ marginTop: '1rem' }}>
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      )}
      <TabelaGenerica
        colunas={colunasTabela}
        dados={dadosPaginados.map((item) => ({
          ...item,
          detalhes: item.saldo ? (
            <button
              style={{
                padding: '0.3rem 0.6rem',
                borderRadius: '4px',
                background: '#1976d2',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
              }}
              onClick={() => {
                console.log('Detalhes do saldo:', item.saldo);
                addNotification('info', 'Detalhes do Pallet', JSON.stringify(item.saldo, null, 2));
              }}
            >
              Ver Saldo
            </button>
          ) : null,
        }))}
        desativarEdicao={true}
        desativarExclusao={true}
        apiEndpoint="/pallet-separacao/"
        habilitarImpressao={true}
        onEditar={() => {}}
        onDeletar={() => {}}
      />
      {/* Paginação Bootstrap */}
      {totalPaginas > 1 && (
        <nav aria-label="Page navigation example" style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
          <ul className="pagination">
            <li className={`page-item${paginaAtual === 1 ? ' disabled' : ''}`}>
              <button
                className="page-link"
                type="button"
                disabled={paginaAtual === 1}
                onClick={() => paginaAtual > 1 && setPaginaAtual(paginaAtual - 1)}
              >
                Previous
              </button>
            </li>
            {/* Exibe até 5 páginas com ajuste dinâmico */}
            {Array.from({ length: Math.min(5, totalPaginas) }, (_, i) => {
              const startPage = Math.max(1, Math.min(paginaAtual - 2, totalPaginas - 4));
              const page = startPage + i;
              if (page > totalPaginas) return null; // Não exibe páginas além do total
              return (
                <li key={page} className={`page-item${paginaAtual === page ? ' active' : ''}`}>
                  <button
                    className="page-link"
                    type="button"
                    onClick={() => setPaginaAtual(page)}
                  >
                    {page}
                  </button>
                </li>
              );
            })}

            {/* Botão "Next" para avançar as páginas */}
            <li className={`page-item${paginaAtual === totalPaginas ? ' disabled' : ''}`}>
              <button
                className="page-link"
                type="button"
                onClick={() => paginaAtual < totalPaginas && setPaginaAtual(paginaAtual + 1)}
              >
                Next
              </button>
            </li>
          </ul>
        </nav>
      )}
    </div>
  );
}