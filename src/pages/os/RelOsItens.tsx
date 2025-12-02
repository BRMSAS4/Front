'use client';
import { SetStateAction, useState, useEffect } from 'react';
import { apiClient } from '@/services/api/apiClient';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import SelectModal from '@/components/GetApi/ModalGet';
import { useUserContext } from '@/contexts/UserContext';
import * as XLSX from 'xlsx';
import { addNotification } from '@/components/Notificacao/notification';

interface OSCabecalho {
  id: number;
  empresa_codigo: string;
  filial_codigo: string;
  armazem_codigo: string;
  codigo: string;
  status: string;
  ativo: boolean;
  data_insert: string;
  data_update: string;
  pallet: string; // Adicionado o campo pallet
}

interface OSItem {
  id: number;
  produto_codigo: string;
  produto_descricao: string;
  picking_codigo: string;
  quantidade: number;
  saldo_OS: number;
  status_OS: string;
  ativo: boolean;
  pallet: string; // Adicionado o campo pallet
}

interface Empresa {
  codigo: string;
  nome_fantasia: string;
}

interface Filial {
  codigo: string;
  nome_fantasia: string;
}
export default function RelOsItens() {
  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [empresa, setEmpresa] = useState(empresaSelecionada || '');
  const [filial, setFilial] = useState(filialSelecionada || '');
  const [codigoOS, setCodigoOS] = useState('');
  const [cabecalhos, setCabecalhos] = useState<OSCabecalho[]>([]);
  const [itens, setItens] = useState<OSItem[]>([]);
  const [cabecalhoSelecionado, setCabecalhoSelecionado] = useState<OSCabecalho | null>(null);
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [selecionados, setSelecionados] = useState<number[]>([]);
  const [status, setStatus] = useState('');
  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento
  // Adicionar paginação do Bootstrap para os cabeçalhos
  const [paginaAtual, setPaginaAtual] = useState(1);
  const itensPorPagina = 20;
  const totalPaginas = Math.ceil(cabecalhos.length / itensPorPagina);
  const cabecalhosPaginados = cabecalhos.slice((paginaAtual - 1) * itensPorPagina, paginaAtual * itensPorPagina);

  // Preenche empresa e filial se vierem do contexto
  useEffect(() => {
    setEmpresa(empresaSelecionada || '');
    setFilial(filialSelecionada || '');
  }, [empresaSelecionada, filialSelecionada]);

  // Dispara a consulta automaticamente quando empresa e filial estão preenchidos
  useEffect(() => {
    if (empresa && filial) {
      consultarCabecalhos();
    }
  }, [empresa, filial]);

  const consultarCabecalhos = async () => {
    setLoading(true); // Indica que o carregamento começou

    let endpoint = '/ordem-separacao/';
    if (codigoOS) {
      endpoint += `${codigoOS}/?empresa=${empresa}&filial=${filial}`;
    } else {
      endpoint += `?empresa=${empresa}&filial=${filial}`;
    }
    if (status) {
      endpoint += `&status=${status}`;
    }

    try {
      const resultado = await apiClient.get(endpoint);
      if (!resultado.success) {
        addNotification('danger', 'Erro', 'Erro ao consultar OS: ' + resultado.error);
        return;
      }
      if (codigoOS) {
        setCabecalhos([
          {
            id: resultado.data.id || 0,
            empresa_codigo: resultado.data.empresa_codigo || '',
            filial_codigo: resultado.data.filial_codigo || '',
            armazem_codigo: resultado.data.armazem_codigo || '',
            codigo: resultado.data.codigo || 'N/A',
            status: resultado.data.status || '',
            ativo: resultado.data.ativo || false,
            data_insert: resultado.data.data_insert || '',
            data_update: resultado.data.data_update || '',
            pallet: resultado.data.pallet || '-', // Mantém o campo pallet no cabeçalho, mas não será exibido
          },
        ]);
      } else {
        setCabecalhos(
          (resultado.data.results || []).map((item: any) => ({
            id: item.id || 0,
            empresa_codigo: item.empresa_codigo || '',
            filial_codigo: item.filial_codigo || '',
            armazem_codigo: item.armazem_codigo || '',
            codigo: item.codigo || 'N/A',
            status: item.status || '',
            ativo: item.ativo || false,
            data_insert: item.data_insert || '',
            data_update: item.data_update || '',
            pallet: item.pallet || '-', // Mantém o campo pallet no cabeçalho, mas não será exibido
          }))
        );
      }
      setItens([]);
      setCabecalhoSelecionado(null);
    } catch (error) {
      console.error('Erro ao consultar OS:', error);
      addNotification('danger', 'Erro', 'Erro ao consultar OS.');
    } finally {
      setLoading(false); // Finaliza o carregamento
    }
  };

  // Quando clicar em "Ver Itens", mostra só a OS selecionada
  const consultarItens = async (cabecalho: OSCabecalho) => {
    const endpoint = `/ordem-separacao/${cabecalho.codigo}/com_itens/?empresa=${cabecalho.empresa_codigo}&filial=${cabecalho.filial_codigo}`;
    const resultado = await apiClient.get(endpoint);
    if (!resultado.success) {
      addNotification('danger', 'Erro', 'Erro ao consultar itens: ' + resultado.error);
      return;
    }
    setItens(
      (resultado.data.reservas || []).map((item: any) => ({
        id: item.id,
        produto_codigo: item.produto_codigo,
        produto_descricao: item.produto_descricao,
        picking_codigo: item.picking_codigo,
        quantidade: item.quantidade,
        saldo_OS: item.saldo_OS,
        status_OS: item.status_OS,
        ativo: item.ativo,
        pallet: resultado.data.pallet || '-', // Captura o campo pallet do cabeçalho
      }))
    );
    setCabecalhoSelecionado(cabecalho);
    // Se não for consulta por código específico, mostra só a OS selecionada
    if (!codigoOS) {
      setCabecalhos([cabecalho]);
    }
    setTimeout(() => {
      const el = document.getElementById('tabela-itens-os');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  // Ao fechar, recarrega todas as OS se não for consulta específica
  const fecharItens = async () => {
    setCabecalhoSelecionado(null);
    setItens([]);
    if (!codigoOS) {
      await consultarCabecalhos();
    }
  };

  // Função para formatar data apenas dia/mês/ano
  function formatarData(data: string) {
    if (!data) return '';
    const d = new Date(data);
    if (isNaN(d.getTime())) return data;
    const dia = String(d.getDate()).padStart(2, '0');
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const ano = d.getFullYear();
    return `${dia}/${mes}/${ano}`;
  }

  const exportarParaExcel = async () => {
    if (cabecalhos.length === 0) {
      addNotification('warning', 'Atenção', 'Nenhum dado disponível para exportar.');
      return;
    }

    const cabecalhosSelecionados = selecionados.length > 0
      ? cabecalhos.filter(cab => selecionados.includes(cab.id))
      : cabecalhos;

    const dadosCabecalhos = cabecalhosSelecionados.map(cab => ({
      Código: cab.codigo,
      Empresa: cab.empresa_codigo,
      Filial: cab.filial_codigo,
      Armazém: cab.armazem_codigo,
      Status: cab.status,
      Ativo: cab.ativo ? 'Sim' : 'Não',
      'Data Insert': formatarData(cab.data_insert),
      'Data Update': formatarData(cab.data_update),
    }));


    const workbook = XLSX.utils.book_new();
    const sheetCabecalhos = XLSX.utils.json_to_sheet(dadosCabecalhos);
    XLSX.utils.book_append_sheet(workbook, sheetCabecalhos, 'Cabeçalhos');

    // Exportar itens apenas se não for "Selecionar Todos" ou se houver OS específicas selecionadas
    if (selecionados.length === 0 || selecionados.length > 0) {
      const dadosItens: any[] = [];
      for (const cab of cabecalhosSelecionados) {
        const endpoint = `/ordem-separacao/${cab.codigo}/com_itens/?empresa=${cab.empresa_codigo}&filial=${cab.filial_codigo}`;
        try {
          const resultado = await apiClient.get(endpoint);
          if (resultado.success) {
            const itensOS = resultado.data.reservas || [];
            itensOS.forEach((item: OSItem) => {
              dadosItens.push({
                'Código OS': cab.codigo,
                'Código Produto': item.produto_codigo,
                Descrição: item.produto_descricao,
                Picking: item.picking_codigo,
                Quantidade: item.quantidade,
                'Saldo OS': item.saldo_OS,
                'Status OS': item.status_OS,
                Ativo: item.ativo ? 'Sim' : 'Não',
              });
            });
          }
        } catch (error) {
          console.error(`Erro ao buscar itens da OS ${cab.codigo}:`, error);
        }
      }

      if (dadosItens.length > 0) {
        const sheetItens = XLSX.utils.json_to_sheet(dadosItens);
        XLSX.utils.book_append_sheet(workbook, sheetItens, 'Itens');
      }
    }

    XLSX.writeFile(workbook, 'Relatorio_OS.xlsx');
  };

  const toggleSelecionarTodos = () => {
    if (selecionados.length === cabecalhos.length) {
      setSelecionados([]);
    } else {
      setSelecionados(cabecalhos.map(cab => cab.id));
    }
  };

  const toggleSelecionar = (id: number) => {
    setSelecionados(prev =>
      prev.includes(id) ? prev.filter(item => item !== id) : [...prev, id]
    );
  };

  // Função para cancelar OS selecionadas
  //(cabecalhoSelecionado,'ViDO LUCAS')


  const cancelarOs = async () => {
    if (!codigoOS) {
      addNotification('warning', 'Atenção', 'Por favor, preencha o campo Código OS antes de cancelar.');
      return;
    }

    try {
      const endpoint = `/ordem-separacao/${codigoOS}/alterar_status/`; // Usa a variável codigoOS
      const payload = {
        status: 'CANCELADO',
        empresa: empresa, // Usa o valor de empresa do formulário
        filial: filial,   // Usa o valor de filial do formulário
      };
      const resposta = await apiClient.post(endpoint, payload); // Altera o método para POST
      if (resposta.success) {
        addNotification('success', 'Sucesso', 'Alteração enviada com sucesso!');
      } else {
        addNotification('danger', 'Erro', 'Erro ao enviar alteração: ' + (resposta?.error || 'Erro desconhecido'));
      }
    } catch (err) {
      console.error('Erro inesperado ao enviar alteração:', err);
      addNotification('danger', 'Erro', 'Erro inesperado ao enviar alteração.');
    }
  };

  const cancelarComCorte = async () => {
    if (!codigoOS) {
        addNotification('warning', 'Atenção', 'Por favor, preencha o campo Código OS antes de cancelar.');
        return;
    }

    try {
        const endpoint = `/ordem-separacao/${codigoOS}/alterar_status/`;
        const payload = {
            empresa: empresa,
            filial: filial,
            status: 'CORTE',
        };
        const resposta = await apiClient.post(endpoint, payload);
        if (resposta.success) {
            addNotification('success', 'Sucesso', 'Alteração enviada com sucesso!');
        } else {
            addNotification('danger', 'Erro', 'Erro ao enviar alteração: ' + (resposta?.error || 'Erro desconhecido'));
        }
    } catch (err) {
        console.error('Erro inesperado ao enviar alteração:', err);
        addNotification('danger', 'Erro', 'Erro inesperado ao enviar alteração.');
    }
};

  // Navegação de páginas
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
    <div
      style={{
        padding: '2rem',
        color: '#1a1a1a',
        background: '#f7f9fb',
        minHeight: '100vh',
        fontFamily: 'Segoe UI, Arial, sans-serif',
      }}
    >
      <h1
        style={{
          fontSize: '2rem',
          fontWeight: 'bold',
          marginBottom: '2rem',
          color: '#050505',
          letterSpacing: '1px',
        }}
      >
        Consulta de OS e Itens:
      </h1>
      <div
        style={{
          display: 'flex',
          gap: '1rem',
          marginBottom: '2rem',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
        }}
      >
        <InputForm
          label={<><strong>Empresa</strong> <span style={{ color: 'red' }}>*</span></>}
          name="empresa"
          value={empresa}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmpresa(e.target.value)}
          maxLength={2}
          flex={undefined}
          onSearch={() => setShowModalEmpresa(true)}
          placeholder={undefined}
          estiloColunas={undefined}
          style={{}} // Adiciona a propriedade style para corrigir o erro de lint
        />
        {/* O SelectModal precisa estar fora do InputForm e renderizado no final do JSX */}
        <InputForm
          label={<><strong>Filial</strong> <span style={{ color: 'red' }}>*</span></>}
          name="filial"
          value={filial}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFilial(e.target.value)}
          maxLength={4}
          flex={undefined}
          onSearch={() => {
            if (!empresa) {
              addNotification('warning', 'Atenção', 'Selecione primeiro uma empresa!');
              return;
            }
            setShowModalFilial(true);
          }}
          placeholder={undefined}
          estiloColunas={undefined}
          style={{}} // Adiciona a propriedade style para corrigir o erro de lint
        />
        
        <InputForm label={<strong>Código OS</strong>} name="codigoOS" value={codigoOS} onChange={(e: React.ChangeEvent<HTMLInputElement>) => setCodigoOS(e.target.value)} maxLength={10} flex={undefined} onSearch={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined} />
        <div style={{ display: 'flex', flexDirection: 'column', minWidth: 140 }}>
          <label style={{ fontWeight: 500, marginBottom: 4 }}>Status</label>
          <select
            name="status"
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            style={{
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              border: '1px solid #b0bec5',
              fontSize: '1rem',
              background: '#fff',
              minWidth: 120,
            }}
          >
            <option value="">Todos</option>
            <option value="pendente">Pendente</option>
            <option value="concluido">Concluído</option>
            <option value="cancelado">Cancelado</option>
            <option value="falta">Falta</option> {/* Adicionado o status "FALTA" */}
          </select>
        </div>
        
        <BotaoPadrao type="button" label="Consultar OS" onClick={consultarCabecalhos} tipo='verde'/>
        <BotaoPadrao type="button" label="Exportar Para Excel" onClick={exportarParaExcel} />
        <BotaoPadrao type="button" label="Cancelar OS" onClick={cancelarOs} tipo='vermelho' />
        <BotaoPadrao type="button" label="Finalizar com Corte" onClick={cancelarComCorte} tipo='vermelho' />
     
      </div>

      {loading && (
        <div className="d-flex justify-content-center" style={{ marginTop: '1rem' }}>
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      )}

      {/* Tabela de cabeçalhos */}
      {cabecalhos.length > 0 && (
        <div style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px #0001', padding: '1rem', marginBottom: '2rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '1rem' }}>
            <thead>
              <tr style={{ background: '#e3f2fd' }}>
                <th style={{ padding: '8px', border: '1px solid #b0bec5' }}>
                  <input
                    type="checkbox"
                    checked={selecionados.length === cabecalhos.length && cabecalhos.length > 0}
                    onChange={toggleSelecionarTodos}
                  />
                </th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Código</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Empresa</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Filial</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Armazém</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Status</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Ativo</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Data Insert</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Data Update</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {cabecalhosPaginados.map(cab => (
                <tr
                  key={cab.id}
                  style={{
                    background: cabecalhoSelecionado?.id === cab.id ? '#0d47a1' : '#fff',
                    color: cabecalhoSelecionado?.id === cab.id ? '#fff' : undefined,
                    transition: 'background 0.2s',
                  }}
                >
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>
                    <input
                      type="checkbox"
                      checked={selecionados.includes(cab.id)}
                      onChange={() => toggleSelecionar(cab.id)}
                    />
                  </td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.codigo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.empresa_codigo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.filial_codigo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.armazem_codigo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.status}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.ativo ? 'Sim' : 'Não'}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{formatarData(cab.data_insert)}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{formatarData(cab.data_update)}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5', textAlign: 'center' }}>
                    <BotaoPadrao type="button" label="Ver Itens" onClick={() => consultarItens(cab)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Navegação de páginas */}
      <nav aria-label="Page navigation example" style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center' }}>
        <ul className="pagination">
          {/* "Previous" sempre visível */}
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

          {/* "Next" sempre visível */}
          <li className={`page-item ${paginaAtual === totalPaginas || cabecalhos.length === 0 ? 'disabled' : ''}`}>
            <button className="page-link" onClick={handleProximaPagina}>Next</button>
          </li>
        </ul>
      </nav>

      {/* Mensagem "Nenhum dado encontrado" sempre visível */}
      {cabecalhos.length === 0 && (
        <div style={{ textAlign: 'center', marginTop: '1rem', color: '#757575' }}>
          Nenhum dado encontrado.
        </div>
      )}

      {/* Tabela de itens abaixo da tabela principal, não como modal */}
      {cabecalhoSelecionado && (
        <div
          id="tabela-itens-os"
          style={{
            background: '#fff',
            borderRadius: 8,
            boxShadow: '0 2px 8px #0001',
            padding: '1rem',
            marginBottom: '2rem',
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <h2
              style={{
                fontWeight: 'bold',
                marginBottom: '1rem',
                color: '#1976d2',
                fontSize: '1.2rem',
              }}
            >
              Itens da OS - {cabecalhoSelecionado.codigo}
            </h2>
            <BotaoPadrao type="button" label="X" onClick={fecharItens} tipo="vermelho" />
          </div>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              fontSize: '1rem',
            }}
          >
            <thead>
              <tr style={{ background: '#e3f2fd' }}>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Código OS</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Código Produto</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Descrição</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Picking</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Quantidade</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Saldo OS</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Pallet</th> {/* Nova coluna Pallet */}
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Status OS</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {itens.map(item => (
                <tr key={item.id}>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cabecalhoSelecionado.codigo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{item.produto_codigo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{item.produto_descricao}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{item.picking_codigo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{item.quantidade}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{item.saldo_OS}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{item.pallet}</td> {/* Exibe o campo Pallet */}
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{item.status_OS}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5', textAlign: 'center' }}>
                    <button
                      style={{
                        padding: '0.4rem 0.8rem',
                        borderRadius: '4px',
                        background: item.status_OS === 'FALTA' ? '#1976d2' : '#ccc',
                        color: '#fff',
                        border: 'none',
                        cursor: item.status_OS === 'FALTA' ? 'pointer' : 'not-allowed',
                      }}
                      disabled={item.status_OS !== 'FALTA'}
                    >
                      Ação
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
      {showModalEmpresa && (
        <SelectModal
          title="Selecionar Empresa"
          url="http://209.97.151.222:8003/api/v1/empresa/"
          displayField={(item: Empresa) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(empresaObj: Empresa) => {
            setEmpresa(empresaObj.codigo);
            setFilial('');
            setShowModalEmpresa(false);
          }}
          onClose={() => setShowModalEmpresa(false)}
        />
      )}
      {showModalFilial && (
        <SelectModal
          title="Selecionar Filial"
          url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${empresa}`}
          displayField={(item: Filial) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(filialObj: Filial) => {
            setFilial(filialObj.codigo);
            setShowModalFilial(false);
          }}
          onClose={() => setShowModalFilial(false)}
        />
      )}
    </div>
  );
}