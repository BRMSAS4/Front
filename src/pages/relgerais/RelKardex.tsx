'use client';
import React, { useEffect, useState, FormEvent } from 'react';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import TabelaGenerica, { Coluna } from '@/components/TabelaGenerica/TabelaGenerica';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import SelectModal from '@/components/GetApi/ModalGet';
import * as XLSX from 'xlsx';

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

interface Dado {
  [key: string]: string | number | boolean | null;
}

const RelKardex: React.FC = () => {
  const [kardexData, setKardexData] = useState<Dado[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [empresa, setEmpresa] = useState('');
  const [filial, setFilial] = useState('');
  const [missao, setMissao] = useState('');
  const [dataInicial, setDataInicial] = useState('');
  const [dataFinal, setDataFinal] = useState('');
  const [produto, setProduto] = useState('');

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const registrosPorPagina = 20;

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const colunasTabela: Coluna[] = [
    { chave: 'numero', titulo: 'Numero' },
    { chave: 'endereco', titulo: 'Endereço' },
    { chave: 'tipo_endereco', titulo: 'Tipo Endereço' },
    { chave: 'movimentacao', titulo: 'Movimentação' },
    { chave: 'quantidade', titulo: 'Quantidade' },
    { chave: 'produto_descricao', titulo: 'Produto' },
    { chave: 'produto_codigo', titulo: 'Código Produto' },
    { chave: 'produto_codigo_barras', titulo: 'Código Barras' },
    { chave: 'os', titulo: 'OS' },
    { chave: 'data_insert', titulo: 'Data Inserção' },
  ];

  useEffect(() => {
    setEmpresa(empresaSelecionada);
    setFilial(filialSelecionada);
  }, [empresaSelecionada, filialSelecionada]);

  useEffect(() => {
    if (empresa && filial) {
      fetchKardex();
    }
  }, [empresa, filial]);

  const formatarData = (data: string | null): string => {
    if (!data) return '-';
    const [dataPart] = data.split(' '); // Remove a parte da hora
    const d = new Date(dataPart);
    if (isNaN(d.getTime())) return dataPart;
    const dia = String(d.getDate()).padStart(2, '0');
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const ano = d.getFullYear();
    return `${dia}/${mes}/${ano}`; // Retorna apenas dia, mês e ano
  };

  const fetchKardex = async (pagina: number = 1) => {
    if (!empresa || !filial) {
      setError('Preencha os campos de empresa e filial para consultar.');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const queryParams = new URLSearchParams({
        empresa,
        filial,
        limit: String(registrosPorPagina),
        offset: String((pagina - 1) * registrosPorPagina),
        ...(missao && { missao }),
        ...(dataInicial && { data_inicial: dataInicial }),
        ...(dataFinal && { data_final: dataFinal }),
        ...(produto && { produto }),
      });

      const endpoint = `/relatorio_estoque/kardex/?${queryParams.toString()}`;
      const response = await apiClient.get(endpoint);

      if (response.success) {
        const dadosFormatados = response.data.map((item: any) => ({
          numero: item.numero,
          endereco: item.endereco,
          tipo_endereco: item.tipo_endereco,
          movimentacao: item.movimentacao,
          quantidade: item.quantidade,
          produto_descricao: item.produto_descricao,
          produto_codigo: item.produto_codigo,
          produto_codigo_barras: item.produto_codigo_barras,
          os: item.os,
          data_insert: item.data_insert,
        }));

        setKardexData(dadosFormatados);
        setTotalPaginas(Math.ceil(response.data.length / registrosPorPagina));
        setPaginaAtual(pagina);
      } else {
        setError('Erro ao carregar os dados do Kardex.');
      }
    } catch (err) {
      console.error('Erro ao buscar o Kardex:', err);
      setError('Erro inesperado ao buscar os dados do Kardex.');
    } finally {
      setLoading(false);
    }
  };

  const exportarParaExcel = () => {
    if (kardexData.length === 0) {
      alert('Nenhum dado disponível para exportar.');
      return;
    }

    const planilha = XLSX.utils.json_to_sheet(kardexData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, planilha, 'Relatório Kardex');
    XLSX.writeFile(workbook, `relatorio_kardex_${empresa}_${filial}.xlsx`);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    fetchKardex();
  };

  const handlePaginaAnterior = () => {
    if (paginaAtual > 1) {
      fetchKardex(paginaAtual - 1);
    }
  };

  const handleProximaPagina = () => {
    if (paginaAtual < totalPaginas) {
      fetchKardex(paginaAtual + 1);
    }
  };

  const renderizarPaginas = () => {
    const paginas = [];
    const maxPaginasVisiveis = 5;
    const inicio = Math.max(1, paginaAtual - Math.floor(maxPaginasVisiveis / 2));
    const fim = Math.min(totalPaginas, inicio + maxPaginasVisiveis - 1);

    for (let i = inicio; i <= fim; i++) {
      paginas.push(
        <li key={i} className={`page-item ${paginaAtual === i ? 'active' : ''}`}>
          <button className="page-link" onClick={() => fetchKardex(i)}>
            {i}
          </button>
        </li>
      );
    }

    if (inicio > 1) {
      paginas.unshift(
        <li key="inicio" className="page-item">
          <button className="page-link" onClick={() => fetchKardex(1)}>
            1
          </button>
        </li>,
        <li key="inicio-ellipsis" className="page-item disabled">
          <span className="page-link">...</span>
        </li>
      );
    }

    if (fim < totalPaginas) {
      paginas.push(
        <li key="fim-ellipsis" className="page-item disabled">
          <span className="page-link">...</span>
        </li>,
        <li key="fim" className="page-item">
          <button className="page-link" onClick={() => fetchKardex(totalPaginas)}>
            {totalPaginas}
          </button>
        </li>
      );
    }

    return paginas;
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
        Relatório Kardex
      </h1>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <InputForm
          label="Empresa"
          name="empresa"
          value={empresa}
          onChange={() => { } }
          maxLength={2}
          onSearch={() => setShowModalEmpresa(true)} flex={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}        />
        {showModalEmpresa && (
          <SelectModal
            title="Selecionar Empresa"
            url="http://209.97.151.222:8003/api/v1/empresa/"
            displayField={(item: Empresa) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(empresaSelecionada: Empresa) => {
              setEmpresa(empresaSelecionada.codigo);
              setFilial('');
              setShowModalEmpresa(false);
            }}
            onClose={() => setShowModalEmpresa(false)}
          />
        )}

        <InputForm
          label="Filial"
          name="filial"
          value={filial}
          onChange={() => { } }
          maxLength={4}
          onSearch={() => {
            if (!empresa) {
              alert('Selecione primeiro uma empresa!');
              return;
            }
            setShowModalFilial(true);
          } } flex={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}        />
        {showModalFilial && (
          <SelectModal
            title="Selecionar Filial"
            url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${empresa}`}
            displayField={(item: Filial) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(filialSelecionada: Filial) => {
              setFilial(filialSelecionada.codigo);
              setShowModalFilial(false);
            }}
            onClose={() => setShowModalFilial(false)}
          />
        )}
      <InputForm
          label="Produto"
          name="produto"
          value={produto}
          onChange={(e) => setProduto(e.target.value)}
          maxLength={20}
          flex={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined} onSearch={undefined}        />
        <InputForm
          label="Numero"
          name="missao"
          value={missao}
          onChange={(e: { target: { value: React.SetStateAction<string>; }; }) => setMissao(e.target.value)}
          maxLength={10} flex={undefined} onSearch={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}        />  
        <InputForm
          label="Data Inicial"
          name="dataInicial"
          value={dataInicial}
          onChange={(e) => setDataInicial(e.target.value)}
          type="date"
          flex={undefined} placeholder={undefined} maxLength={undefined} style={undefined} estiloColunas={undefined} onSearch={undefined}        />
        <InputForm
          label="Data Final"
          name="dataFinal"
          value={dataFinal}
          onChange={(e) => setDataFinal(e.target.value)}
          type="date"
          flex={undefined} placeholder={undefined} maxLength={undefined} style={undefined} estiloColunas={undefined} onSearch={undefined}        />
    
        <BotaoPadrao type="submit" label="Consultar" onClick={undefined} tipo='verde' />
        <BotaoPadrao type="button" label="Exportar Excel" onClick={exportarParaExcel} />
      </div>

      {loading && <div>Carregando dados do Kardex...</div>}
      {error && <div style={{ color: 'red' }}>{error}</div>}

      <div style={{ marginTop: '1rem', overflowX: 'auto', background: '#fff', borderRadius: '12px', padding: '1rem' }}>
        <TabelaGenerica
          colunas={colunasTabela}
          dados={kardexData}
          onEditar={() => { } }
          onDeletar={() => { } }
          camposNaoEditaveis={['missao', 'data_insert']}
          desativarEdicao={true}
          desativarExclusao={true} apiEndpoint={''}        />
        <nav aria-label="Page navigation example" style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
          <ul className="pagination">
            <li className={`page-item ${paginaAtual === 1 ? 'disabled' : ''}`}>
              <button
                className="page-link"
                onClick={handlePaginaAnterior}
                disabled={paginaAtual === 1}
              >
                Previous
              </button>
            </li>
            {renderizarPaginas()}
            <li className={`page-item ${paginaAtual === totalPaginas ? 'disabled' : ''}`}>
              <button
                className="page-link"
                onClick={handleProximaPagina}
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
};

export default RelKardex;
