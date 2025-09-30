'use client';
import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { apiClient } from '@/services/api/apiClient';
import { format } from 'date-fns'
import { useUserContext } from '@/contexts/UserContext';
import { refreshTokenIfNeeded } from '@/services/auth';
import { JSX } from 'react/jsx-runtime';

import SelectModal from '@/components/GetApi/ModalGet';
import * as XLSX from 'xlsx';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';  
import TabelaGenerica, { Coluna, CampoExtraEdicao } from '@/components/TabelaGenerica/TabelaGenerica';
import ConsultaProduto from '../consulta';

interface Dado {  
  [key: string]: string | number | boolean | null;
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


export default function RelPro() {
  const colunasTabela: Coluna[] = [
    { chave: 'codigo', titulo: 'Código Produto' },
    { chave: 'descricao', titulo: 'Descrição' },
    { chave: 'unidade_medida', titulo: 'Unidade de Medida' },
    { chave: 'peso_bruto', titulo: 'Peso Bruto' },
    { chave: 'peso_liquido', titulo: 'Peso Líquido' },
    { chave: 'altura', titulo: 'Altura' },
    { chave: 'largura', titulo: 'Largura' },
    { chave: 'comprimento', titulo: 'Comprimento' },
    { chave: 'ativo', titulo: 'Ativo' },
    { chave: 'data_insert', titulo: 'Data Inclusão' },
    { chave: 'data_update', titulo: 'Data Edição' },
  ];
  const { tema } = useTheme();
  const router = useRouter();
  const [limites, setLimites] = useState<{ [key: string]: boolean }>({});

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [empresa, setEmpresa] = useState<string>(empresaSelecionada);
  const [filial, setFilial] = useState<string>(filialSelecionada);
  const [dados, setDados] = useState<Dado[]>([]);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    empresa: empresaSelecionada,
    filial: filialSelecionada,
    codigo: '',
  });

  const [itemEditando, setItemEditando] = useState<Dado | null>(null);
  const [codigoBarras, setCodigoBarras] = useState<string>('');
  const [filtroProduto, setFiltroProduto] = useState('');

  const nomesColunas: { [key: string]: string } = {
    empresa:'Empresa',	
    filial: 'Filial',
    codigo: 'Código Produto',
    ativo: 'Ativo',
    pesob: 'Peso Bruto',
    pesol: 'Peso Liquído',
    altura: 'Altura',
    largura: 'Largura',
    comprimento: 'Comprimento',
    data_insert: 'Data Inclusão',
    data_update: 'Data Edição',
  };

  const registrosPorPagina = 10; // Defina o número de registros por página


  useEffect(() => {
    const validarToken = async () => {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        alert('Sessão expirada. Faça login novamente.');
        router.push('/');
      }
    };
    validarToken();
  }, [router]);

  // Atualiza form com empresa e filial do contexto quando mudam
  useEffect(() => {
    setForm({
      empresa: empresaSelecionada,
      filial: filialSelecionada,
      codigo: '',
    });
  }, [empresaSelecionada, filialSelecionada]);

  // Dispara a consulta automaticamente quando empresa e filial estão preenchidos
  useEffect(() => {
    if (form.empresa && form.filial) {
      handleConsulta();
    }
  }, [form.empresa, form.filial]);


  
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, maxLength } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: value,
    }));

    setLimites(prev => ({
        ...prev,
        [name]: maxLength !== -1 && value.length >= maxLength,
      }));
    };

  const handleConsulta = async (pagina: number = 1) => {
    setLoading(true);
    try {
      const { empresa, filial, codigo } = form;
      //alert(`🔍 Consultando com os filtros:\n${JSON.stringify(form, null, 2)}`);

      const endpoint = `/produto/?empresa=${empresa}&filial=${filial}&limit=${registrosPorPagina}&offset=${(pagina - 1) * registrosPorPagina}`;
      const resultado = await apiClient.get(endpoint);

      if (!resultado.success) {
        alert(`❌ Erro na consulta: ${resultado.error}`);
        console.error('Detalhe do erro:', resultado.detail);
        return;
      }

      let json: Dado[] = resultado.data.results;

      if (!Array.isArray(json)) {
        alert('A resposta da API não é um array.');
        console.error('Resposta inesperada da API:', json);
        return;
      }

      // Trata os campos de data
      json = json.map(item => ({
        ...item,
        data_insert: formatarData(String(item.data_insert)),
        data_update: formatarData(String(item.data_update)),
      }));

      // Aplica filtro por produto
      if (filtroProduto.trim()) {
        json = json.filter(item =>
          String(item.codigo ?? '').toLowerCase().includes(filtroProduto.toLowerCase()) ||
          String(item.descricao ?? '').toLowerCase().includes(filtroProduto.toLowerCase())
        );
      }

      setDados(json);
      setPaginaAtual(pagina);
      setTotalPaginas(Math.ceil(resultado.data.count / registrosPorPagina));
      // Seleciona automaticamente o primeiro item para edição, se houver
      if (json.length > 0) {
        setItemEditando(json[0]);
        await buscarCodigoBarras(form.empresa, form.filial, String(json[0].codigo));
      } else {
        setItemEditando(null);
        setCodigoBarras('');
      }
      //console.log('🔎 Resultado da API:', json);
      //alert('Consulta feita com sucesso!');
    } catch (error) {
      console.error('Erro ao buscar dados:', error);
      alert('Erro ao buscar dados. Verifique o console para mais detalhes.');
    } finally {
      setLoading(false);
    }
  };

  const formatarData = (data: string): string => {
    if (!data) return '';
    const d = new Date(data);
    if (isNaN(d.getTime())) return data;
    const dia = String(d.getDate()).padStart(2, '0');
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const ano = d.getFullYear();
    return `${dia}/${mes}/${ano}`;
  };

  const exportarParaExcel = () => {
    if (dados.length === 0) {
      alert('Nenhum dado disponível para exportar.');
      return;
    }

    const dadosRenomeados = dados.map((item) => {
      const novoItem: { [key: string]: string | number | boolean | null } = {};
      for (const chave in item) {
        const novoNome = nomesColunas[chave] || chave;
        novoItem[novoNome] = item[chave];
      }
      return novoItem;
    });
    
    const planilha = XLSX.utils.json_to_sheet(dadosRenomeados);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, planilha, 'Relatório');
    XLSX.writeFile(workbook, `relatorio_${empresa}_${filial}.xlsx`);
  };

  //console.log('itemEditando:', itemEditando);
  //console.log('codigo:', itemEditando?.codigo);

 // console.log(
    //'Dados para exportação:',
    //form.empresa,
    //form.filial,
    //form.codigo,
   // itemEditando ? String(itemEditando.codigo) : ''
  //);

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleConsulta();
    console.log('itemEditando no submit:', itemEditando);
    if (itemEditando && itemEditando.codigo !== undefined && itemEditando.codigo !== null) {
      buscarCodigoBarras(form.empresa, form.filial, String(itemEditando.codigo));
    } else {
      console.warn('itemEditando está nulo ou sem campo codigo:', itemEditando);
    }
  };

  const colunas = dados.length > 0 ? Object.keys(dados[0]) : [];
  //console.log(dados)

  const handlePaginaAnterior = () => {
    if (paginaAtual > 1) {
      handleConsulta(paginaAtual - 1);
    }
  };

  const handleProximaPagina = () => {
    if (paginaAtual < totalPaginas) {
      handleConsulta(paginaAtual + 1);
    }
  };
  
  const buscarCodigoBarras = async (empresa: string, filial: string, codigo: string) => {
    try {
      const endpoint = `/variacao/?empresa=${empresa}&filial=${filial}&produto=${codigo}`;
      const resultado = await apiClient.get(endpoint);
      console.log('Endpoint Código de Barras:', endpoint);
      console.log('Resultado Código de Barras:', resultado);

      if (resultado.success && resultado.data.results && resultado.data.results.length > 0) {
        // Mostra apenas o primeiro código de barras encontrado
        const primeiroCodigo = resultado.data.results[0].codigo_barra;
        setCodigoBarras(primeiroCodigo);
        return primeiroCodigo;
      } else {
        setCodigoBarras('Não encontrado');
        return 'Não encontrado';
      }
    } catch {
      setCodigoBarras('Erro ao buscar');
      return 'Erro ao buscar';
    }
  };

  const camposExtrasEdicao: CampoExtraEdicao[] = [
    {
      chave: 'codigo_barra',
      titulo: 'Código de Barras',
      render: (valor, onChange) => (
        <input
          value={codigoBarras}
          disabled
          style={{
            width: "100%",
            padding: 6,
            border: "1px solid #070707",
            borderRadius: 4,
            background: "#fffefe"
          }}
          onFocus={async () => {
            if (itemEditando) {
              await buscarCodigoBarras(form.empresa, form.filial, String(itemEditando.codigo));
            }
          }}
        />
      )
    },
    // Você pode adicionar outros campos extras aqui
  ];

  return (
    <div
      style={{
        background: 'linear-gradient(90deg, #f5f7fa 0%, #c3cfe2 100%)',
        minHeight: '100vh',
        fontFamily: 'Arial, sans-serif',
        padding: '2rem'
      }}
    >
      <div style={{ maxWidth: 1200, margin: '0 auto' }}>
        <form
          onSubmit={handleSubmit}
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem',
            color: '#1a1a1a',
            alignItems: 'flex-start',
          }}
        >
          <h1 style={{
            fontSize: '2rem',
            fontWeight: 'bold',
            color: '#030303',
            marginBottom: '2rem',
            letterSpacing: 1,
            textShadow: '0 2px 8px #1976d222'
          }}>
            Relatório Produto
          </h1>

          <div style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            background: '#fff',
            borderRadius: '12px',
            boxShadow: '0 2px 12px #0001',
            padding: '1rem',
            alignItems: 'flex-start',
            width: '100%'
          }}>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
              <InputForm
                label="Empresa"
                name="empresa"
                value={form.empresa}
                onChange={handleChange}
                maxLength={2}
                onSearch={() => setShowModalEmpresa(true)}
                flex={undefined}
              />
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
              <InputForm
                label="Filial"
                name="filial"
                value={form.filial}
                onChange={handleChange}
                maxLength={4}
                onSearch={() => {
                  if (!form.empresa) return alert('Selecione primeiro uma empresa!');
                  setShowModalFilial(true);
                }}
                flex={undefined}
              />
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
              {/* Filtro por produto */}
              <InputForm
                label="Produto"
                name="filtroProduto"
                value={filtroProduto}
                onChange={e => setFiltroProduto(e.target.value)}
                maxLength={32}
                flex={undefined}
                onSearch={undefined}
                style={{
                  padding: '0.4rem 0.7rem',
                  borderRadius: '6px',
                  border: '1px solid #b0bec5',
                  fontSize: '1rem',
                  width: 140
                }}
              />
            </div>
            <div style={{
              display: 'flex',
              gap: '0.5rem',
            }}>
              <BotaoPadrao type="submit" label="Consultar" onClick={undefined} tipo='verde'/>
              <BotaoPadrao type="button" label="Exportar Excel" onClick={exportarParaExcel} />
            </div>
          </div>

          <div style={{
            marginTop: '1rem',
            overflowX: 'auto',
            background: '#fff',
            borderRadius: '12px',
            boxShadow: '0 2px 12px #0001',
            padding: '1rem',
            width: '100%',
            maxWidth: '100vw',
            minWidth: 0
          }}>
            <div style={{ width: '100%', overflowX: 'auto' }}>
              <TabelaGenerica
                colunas={colunasTabela}
                dados={dados.length > 0 ? dados : [Object.fromEntries(colunasTabela.map(col => [col.chave, '']))]}
                onEditar={async (item: any) => {
                  setItemEditando(item);
                  await buscarCodigoBarras(form.empresa, form.filial, String(item.codigo));
                }}
                onDeletar={(item: any) => {
                  console.log('Deletar item:', item);
                  const confirmar = confirm(`Tem certeza que deseja excluir o item: ${JSON.stringify(item)}?`);
                  if (confirmar) {
                    alert('Item excluído com sucesso!');
                  }
                }}
                camposNaoEditaveis={['empresa', 'filial', 'codigo']}
                linhaStyle={{ fontSize: '0.90rem', padding: '0.2rem 0.5rem', height: '26px' }}
                camposExtrasEdicao={itemEditando ? [
                  {
                    chave: 'codigo_barra',
                    titulo: 'Código de Barras',
                    render: (valor, onChange) => (
                      <input
                        value={codigoBarras}
                        disabled
                        style={{
                          width: "100%",
                          padding: 4,
                          fontSize: '0.95rem',
                          border: "1px solid #070707",
                          borderRadius: 4,
                          background: "#ffffff"
                        }}
                        onFocus={async () => {
                          if (itemEditando) {
                            await buscarCodigoBarras(form.empresa, form.filial, String(itemEditando.codigo));
                          }
                        }}
                      />
                    )
                  }
                ] : []}
              />
            </div>
            <nav aria-label="Page navigation example" style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'flex-end' }}>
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
                <li className="page-item">
                  <span className="page-link">
                    Página {paginaAtual} de {totalPaginas}
                  </span>
                </li>
                <li className={`page-item ${paginaAtual === totalPaginas ? 'disabled' : ''}`}>
                  <button
                    className="page-link"
                    onClick={handleProximaPagina}
                    disabled={paginaAtual === totalPaginas}
                  >
                    Next
                  </button>
                </li>
              </ul>
            </nav>
          </div>
        </form>
      </div>
    </div>
  );
}