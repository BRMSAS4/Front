'use client';
import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import { refreshTokenIfNeeded } from '@/services/auth';
import { addNotification } from '@/components/Notificacao/notification';
import TabelaGenerica, { Coluna, CampoExtraEdicao } from '@/components/TabelaGenerica/TabelaGenerica';

import SelectModal from '@/components/GetApi/ModalGet';
import * as XLSX from 'xlsx';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';  

interface Dado {  
  [key: string]: string | number | boolean | null | undefined; // Ajustado para aceitar undefined
  uz?: string; // Campo opcional 'uz' do tipo string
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
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [isNavigating, setIsNavigating] = useState(false);
  const registrosPorPagina = 20;
 
  const router = useRouter();
  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [dados, setDados] = useState<Dado[]>([]);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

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
    //{ chave: 'data_insert', titulo: 'Data Inclusão' },
    //{ chave: 'data_update', titulo: 'Data Edição' },
  ];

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

  useEffect(() => {
    const validarToken = async () => {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        addNotification('danger', 'Sessão expirada', 'Faça login novamente.');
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
    };


  // Certifique-se de que a função formatarData está definida antes de ser usada
  const formatarData = (data: string): string => {
    if (!data) return '';
    const d = new Date(data);
    if (isNaN(d.getTime())) return data;
    const dia = String(d.getDate()).padStart(2, '0');
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const ano = d.getFullYear();
    return `${dia}/${mes}/${ano}`;
  };

    const handleConsulta = async (pagina: number = 1) => {
      setLoading(true); // Indica que o carregamento começou
      try {
        const { empresa, filial } = form;
        const offset = (pagina - 1) * registrosPorPagina;

        if (filtroProduto.trim()) {
          const endpoint = `/produto/${filtroProduto}/?empresa=${empresa}&filial=${filial}`;
          const resultado = await apiClient.get(endpoint);
          
          if (!resultado.data) {
            addNotification('warning', 'Produto não encontrado', '❌ Produto não encontrado.');
            setLoading(false); // Finaliza o carregamento
            return;
          }

          const json: Dado[] = Array.isArray(resultado.data) ? resultado.data : [resultado.data];

          setDados(json.map(item => ({
            ...item,
            metodo: 'produto', // Adicionado campo 'metodo' com valor 'produto'
            ativo: item.ativo ? 'Sim' : 'Não',
            codigo: item.codigo || filtroProduto, // Corrigido para garantir que o código não fique vazio
            data_insert: item.data_insert ? formatarData(String(item.data_insert)) : '',
            data_update: item.data_update ? formatarData(String(item.data_update)) : '',
          })));
          setPaginaAtual(1);
          setTotalPaginas(1);
        } else {
          const endpoint = `/produto/?empresa=${empresa}&filial=${filial}&limit=${registrosPorPagina}&offset=${offset}`;
          const resultado = await apiClient.get(endpoint);

          if (!resultado.data?.results) {
            addNotification('warning', 'Nenhum produto encontrado', '❌ Nenhum produto encontrado.');
            setLoading(false); // Finaliza o carregamento
            return;
          }
          const json: Dado[] = resultado.data.results;

          setDados(json.map(item => ({
            ...item,
            metodo: 'produto', // Adicionado campo 'metodo' com valor 'produto'
            armazem: '0001',
            empresa: form.empresa, // Adicionado campo 'empresa' com valor da empresa
            filial: form.filial, // Adicionado campo 'filial' com valor da filial
            codigo: item.codigo || filtroProduto, // Corrigido para garantir que o código não fique vazio
            ativo: item.ativo ? 'Sim' : 'Não',
            data_insert: item.data_insert ? formatarData(String(item.data_insert)) : '',
            data_update: item.data_update ? formatarData(String(item.data_update)) : '',
          })));
          setPaginaAtual(pagina);
          setTotalPaginas(Math.ceil(resultado.data.count / registrosPorPagina));
        }
      } catch (error) {
        console.error('Erro ao buscar dados:', error);
        addNotification('danger', 'Erro ao buscar dados', 'Verifique o console para mais detalhes.');
      } finally {
        setLoading(false); // Finaliza o carregamento, mesmo em caso de erro
      }
    };

    const handleAlterar = async (itemEditado: Dado) => {
  const dadosPatch: any = {};
  const registroOriginal = dados.find(d => d.codigo === itemEditado.codigo);

  Object.keys(itemEditado).forEach((key) => {
    if (!registroOriginal) return;
    if (itemEditado[key] !== registroOriginal[key]) {
      dadosPatch[key] = itemEditado[key];
    }
  });

  try {
    const endpoint = `/produto/${itemEditado.codigo}/?empresa=${form.empresa}&filial=${form.filial}`;
    const result = await apiClient.patch(endpoint, dadosPatch);
    if (result.success) {
      addNotification('success', 'Sucesso', 'Alteração enviada com sucesso!');
      const updatedItem = await apiClient.get(endpoint);
      if (updatedItem.success) {
        const itemTratado = {
          ...updatedItem.data,
          data_insert: formatarData(String(updatedItem.data.data_insert)),
          data_update: formatarData(String(updatedItem.data.data_update)),
        };
        setDados(prev => prev.map(d => d.codigo === itemEditado.codigo ? itemTratado : d));
      }
    } else {
      addNotification('danger', 'Erro', 'Erro ao enviar alteração: ' + (result?.error || 'Erro desconhecido'));
    }
  } catch (err) {
    console.error('Erro inesperado ao enviar alteração:', err);
    addNotification('danger', 'Erro inesperado', 'Erro inesperado ao enviar alteração.');
  }
};

    const handleDeletar = async (item: Dado) => {
    try {
        const endpoint = `/produto/${item.codigo}/?empresa=${form.empresa}&filial=${form.filial}`;
        const result = await apiClient.delete(endpoint);
        if (result.success) {
            addNotification('success', 'Sucesso', 'Produto excluído com sucesso!');
            setDados(prev => prev.filter(d => d.codigo !== item.codigo));

            // Realiza uma nova consulta após a exclusão
            const consultaEndpoint = `/produto/?empresa=${form.empresa}&filial=${form.filial}`;
            const consultaResult = await apiClient.get(consultaEndpoint);

            if (!consultaResult.success && consultaResult.error?.status === 404) {
                const errorMessage = consultaResult.error?.data?.error?.[0]?.message || 'Produto não encontrado';
                addNotification('danger', 'Erro', errorMessage);
                setDados([]); // Limpa os dados exibidos
            } else if (consultaResult.success) {
                const json: Dado[] = consultaResult.data.results;
                setDados(json.map(item => ({
                    ...item,
                    data_insert: formatarData(String(item.data_insert)),
                    data_update: formatarData(String(item.data_update)),
                })));
            }
        } else {
            addNotification('danger', 'Erro', 'Erro ao excluir o produto.');
        }
    } catch (err) {
        console.error('Erro inesperado ao excluir:', err);
        addNotification('danger', 'Erro inesperado', 'Erro inesperado ao excluir.');
    }
  };

  const exportarParaExcel = () => {
    if (dados.length === 0) {
      addNotification('warning', 'Atenção', 'Nenhum dado disponível para exportar.');
      return;
    }

    const dadosRenomeados = dados.map((item) => {
      const novoItem: { [key: string]: string | number | boolean | null } = {};
      for (const chave in item) {
        const novoNome = nomesColunas[chave] || chave;
        novoItem[novoNome] = item[chave] ?? null; // Substitui undefined por null
      }
      return novoItem;
    });
    
    const planilha = XLSX.utils.json_to_sheet(dadosRenomeados);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, planilha, 'Relatório');
    XLSX.writeFile(workbook, `relatorio_${empresa}_${filial}.xlsx`);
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


  const buscarCodigoBarras = async (empresa: string, filial: string, codigo: string) => {
    try {
      const endpoint = `/variacao/?empresa=${empresa}&filial=${filial}&produto=${codigo}`;
      const resultado = await apiClient.get(endpoint);

      //('Endpoint Código de Barras:', endpoint);
      //('Resultado Código de Barras:', resultado);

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

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!isNavigating) {
      handleConsulta();
      //('itemEditando no submit:', itemEditando);
      if (itemEditando && itemEditando.codigo !== undefined && itemEditando.codigo !== null) {
        buscarCodigoBarras(form.empresa, form.filial, String(itemEditando.codigo));
      } else {
        console.warn('itemEditando está nulo ou sem campo codigo:', itemEditando);
      }
    }
  };

  const colunas = dados.length > 0 ? Object.keys(dados[0]) : [];
  ////(dados)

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

  // Define a função handleFiltroProdutoChange corretamente
  const handleFiltroProdutoChange = (e: ChangeEvent<HTMLInputElement>) => {
    setFiltroProduto(e.target.value);
  };

  return (
    <div
      style={{
        background: 'linear-gradient(90deg, #f5f7fa 0%, #c3cfe2 100%)',
        minHeight: '100vh',
        fontFamily: 'Arial, sans-serif',
        padding: '2rem'
      }}
    >
      <div style={{ }}> {/* Expandido para 95% da largura */}
        <div>
          <form
            onSubmit={handleSubmit}
            style={{
              //flex: 1,
              //display: 'flex',
              flexDirection: 'column',
              gap: '1rem',
              color: '#1a1a1a',
              //alignItems: 'stretch',
            }}
          >
            <h1 style={{
              fontSize: '2rem',
              fontWeight: 'bold',
              color: '#030303',
              //marginBottom: '2rem',
              letterSpacing: 1,
              //textShadow: '0 2px 8px #1976d222',
              //textAlign: 'center'
            }}>
              Relatório Produto
            </h1>

            <div style={{
              display: 'flex',
              flexWrap: 'wrap',
              gap: '1rem',
              background: '#fff',
              borderRadius: '12px',
              boxShadow: '0 2px 12px #0001',
              padding: '1rem',
              alignItems: 'flex-start',
              justifyContent: 'space-between',
            }}>
              <div style={{  }}> {/* Expandido para 30% */}
                <InputForm
                  label={<><strong>Empresa</strong> <span style={{ color: 'red' }}>*</span></>}
                  name="empresa"
                  value={form.empresa}
                  onChange={handleChange}
                  maxLength={2}
                  onSearch={() => setShowModalEmpresa(true)}
                  flex={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}                />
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
              </div>
              <div style={{ }}> {/* Expandido para 30% */}
                <InputForm
                  label={<><strong>Filial</strong> <span style={{ color: 'red' }}>*</span></>}
                  name="filial"
                  value={form.filial}
                  onChange={handleChange}
                  maxLength={4}
                  onSearch={() => {
                    const empresa = form.empresa; // Obtém o valor de empresa do formulário
                    const filial = form.filial; // Obtém o valor de filial do formulário

                    if (!form.empresa) {
                      addNotification('warning', 'Selecione primeiro uma empresa!', ''); // Adicionado terceiro argumento vazio
                    }
                    setShowModalFilial(true);
                  } }
                  flex={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}                />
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
              </div>
               <InputForm
                label="Produto"
                name="filtroProduto"
                value={filtroProduto}
                onChange={handleFiltroProdutoChange}
                maxLength={32}
                flex={undefined}
                onSearch={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}                />
              <div style={{ flex: '1 1 30%', display: 'flex', gap: '0.5rem' }}> {/* Expandido para 30% */}
                <BotaoPadrao type="submit" label="Consultar" onClick={undefined} tipo='verde' />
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
              maxWidth: '100%',
              minWidth: 0
            }}>        
              {loading && (
              <div className="d-flex justify-content-center" style={{ marginTop: '1rem' }}>
                <div className="spinner-border" role="status">
                  <span className="sr-only">Loading...</span>
                </div>
              </div>
              )}
              <div style={{ width: '100%', overflowX: 'auto' }}>
                <TabelaGenerica
                  colunas={colunasTabela}
                  dados={dados.length > 0 ? dados : [Object.fromEntries(colunasTabela.map(col => [col.chave, '']))]}
                  desativarEdicao={true}
                  desativarExclusao={true}
                  habilitarImpressao={true}
                  apiEndpoint={''}  
                  onEditar={async (item: any) => {
                    setItemEditando(item);
                    await buscarCodigoBarras(form.empresa, form.filial, String(item.codigo));
                    await handleAlterar(item); // Adiciona a funcionalidade de alteração
                  }}
                  onDeletar={async (item: any) => {
                    //('Deletar item:', item);
                    await handleDeletar(item); // Adiciona a funcionalidade de exclusão
                  }}
                  camposNaoEditaveis={['empresa', 'filial', 'codigo', 'unidade_medida', 'data_insert', 'data_update']}
                  camposExtrasEdicao={itemEditando ? camposExtrasEdicao : []}
                  
                />
              </div>
              {/* Atualizar a navegação de páginas para exibir até 5 páginas com botão "..." */}
              <nav aria-label="Page navigation example" style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center' }}>
                <ul className="pagination">
                  {/* "Previous" */}
                  <li className={`page-item ${paginaAtual === 1 ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={handlePaginaAnterior}>Previous</button>
                  </li>

                  {/* Mostra até 5 páginas, ajustando o intervalo conforme necessário */}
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

                  {/* "Next" */}
                  <li className={`page-item ${paginaAtual === totalPaginas ? 'disabled' : ''}`}>
                    <button className="page-link" onClick={handleProximaPagina}>Next</button>
                  </li>
                </ul>
              </nav>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}