'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import addNotification from '@/components/Notificacao/notification';

import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import SelectModal from '@/components/GetApi/ModalGet';
import * as XLSX from 'xlsx';

interface Item {
  produto: string;
  descricao: string;
  quantidade_a_receber: number;
  quantidade_recebida: number;
  uz: string;
}

interface OrdemProducao {
  id: number;
  empresa_codigo: string;
  filial_codigo: string;
  op: string;
  status: string;
  tipo: string;
  ativo: boolean;
  data_insert: string;
  data_update: string;
  
}

interface Empresa {
  codigo: string;
  nome_fantasia: string;
}

interface Filial {
  codigo: string;
  nome_fantasia: string;
}


export default function RelatorioOrdemProd() {
  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [empresa, setEmpresa] = useState(empresaSelecionada || '');
  const [filial, setFilial] = useState(filialSelecionada || '');
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
 
  const [codigo, setCodigo] = useState('');
  const [ordens, setOrdens] = useState<OrdemProducao[]>([]);
  const [itens, setItens] = useState<Item[]>([]);
  const [ordemSelecionada, setOrdemSelecionada] = useState<OrdemProducao | null>(null);
  const [selecionados, setSelecionados] = useState<number[]>([]); // Estado para armazenar as OPs selecionadas
  const [paginaAtual, setPaginaAtual] = useState(1); // Estado para a página atual
  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento

  const itensPorPagina = 20; // Máximo de 20 itens por página

  // Calcula o total de páginas
  const totalPaginas = Math.ceil(ordens.length / itensPorPagina);

  // Dados paginados
  const ordensPaginadas = ordens.slice((paginaAtual - 1) * itensPorPagina, paginaAtual * itensPorPagina);

  useEffect(() => {
    setEmpresa(empresaSelecionada || '');
    setFilial(filialSelecionada || '');
  }, [empresaSelecionada, filialSelecionada]);


  useEffect(() => {
    if (empresa && filial) {
      consultarOrdens();
    }
  }, [empresa, filial]);


  // === CONSULTA ORDENS ===
  const consultarOrdens = async () => {
    if (!empresa || !filial) {
      addNotification('warning', 'Atenção', 'Preencha empresa e filial antes de consultar.');
      return;
    }

    setLoading(true); // Indica que o carregamento começou

    try {
      let endpoint = '/producao/';
      if (codigo) endpoint += `${codigo}/?empresa=${empresa}&filial=${filial}`;
      else endpoint += `?empresa=${empresa}&filial=${filial}`;

      const resultado = await apiClient.get(endpoint);

      if (!resultado.success) {
        addNotification('danger', 'Erro', 'Erro ao consultar OP: ' + resultado.error);
        return;
      }

      if (codigo) setOrdens([resultado.data]);
      else setOrdens(resultado.data.results || []);

      setItens([]);
      setOrdemSelecionada(null);
    } catch (error) {
      console.error('Erro ao consultar ordens:', error);
      addNotification('danger', 'Erro', 'Erro ao consultar ordens. Veja o console para mais detalhes.');
    } finally {
      setLoading(false); // Finaliza o carregamento
    }
  };

  // === CONSULTA ITENS DE UMA OP ===
  const consultarItens = async (ordem: OrdemProducao) => {
    const endpoint = `/producao/${ordem.op}/?empresa=${ordem.empresa_codigo}&filial=${ordem.filial_codigo}`;
    const resultado = await apiClient.get(endpoint);

    if (!resultado.success) {
      addNotification('danger', 'Erro', 'Erro ao buscar itens: ' + resultado.error);
      return;
    }

    setItens(resultado.data.itens || []);
    setOrdemSelecionada(ordem);

    // Atualiza o estado para exibir apenas a OP consultada
    setOrdens([ordem]);

    setTimeout(() => {
      const el = document.getElementById('tabela-itens-op');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  const fecharItens = () => {
    setItens([]);
    setOrdemSelecionada(null);
    consultarOrdens();
  };

  // === EXPORTAR ===
  const exportarParaExcel = async () => {
    if (ordens.length === 0) {
      addNotification('warning', 'Atenção', 'Nenhum dado disponível para exportar.');
      return;
    }

    const ordensSelecionadas = selecionados.length > 0
      ? ordens.filter((o) => selecionados.includes(o.id))
      : ordens;

    const dadosCabecalhos = ordensSelecionadas.map((o) => ({
      'Ordem': o.op,
      'Empresa': o.empresa_codigo,
      'Filial': o.filial_codigo,
      'Status': o.status,
      'Tipo': o.tipo,
      'Ativo': o.ativo ? 'Sim' : 'Não',
      'Data Insert': new Date(o.data_insert).toLocaleString(),
      'Data Update': new Date(o.data_update).toLocaleString(),
    }));

    const workbook = XLSX.utils.book_new();
    const sheetCabecalhos = XLSX.utils.json_to_sheet(dadosCabecalhos);
    XLSX.utils.book_append_sheet(workbook, sheetCabecalhos, 'Ordens');

    if (ordemSelecionada && itens.length > 0) {
      const sheetItens = XLSX.utils.json_to_sheet(
        itens.map((item) => ({
          Ordem: ordemSelecionada.op,
          Produto: item.produto,
          'Qtd. a Receber': item.quantidade_a_receber,
          'Qtd. Recebida': item.quantidade_recebida,
          UZ: item.uz,
        }))
      );
      XLSX.utils.book_append_sheet(workbook, sheetItens, 'Itens');
    }

    XLSX.writeFile(workbook, 'Relatorio_OP.xlsx');
  };

  // Função para selecionar ou desmarcar todas as OPs
  const toggleSelecionarTodos = () => {
    if (selecionados.length === ordens.length) {
      setSelecionados([]); // Desmarca todas
    } else {
      setSelecionados(ordens.map((o) => o.id)); // Seleciona todas
    }
  };

  // Função para selecionar ou desmarcar uma OP específica
  const toggleSelecionar = (id: number) => {
    setSelecionados((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const validarCamposObrigatorios = (): boolean => {
    if (!empresa) {
      addNotification('warning', 'Atenção', 'O campo Empresa é obrigatório.');
      return false;
    }

    if (!filial) {
      addNotification('warning', 'Atenção', 'O campo Filial é obrigatório.');
      return false;
    }

    return true;
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (validarCamposObrigatorios()) {
      consultarOrdens();
    }
  };

  const exportarDados = () => {
    if (!validarCamposObrigatorios()) {
      return;
    }

    if (ordens.length === 0) {
      addNotification('warning', 'Atenção', 'Nenhum dado disponível para exportar.');
      return;
    }

    // ...existing export logic...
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
        Relatório de Ordens de Produção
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
          label={<span style={{ fontWeight: 'bold' }}>Empresa <span style={{ color: 'red' }}>*</span></span>}
          name="empresa"
          value={empresa}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setEmpresa(e.target.value)}
          maxLength={2}
          onSearch={() => setShowModalEmpresa(true)} // Adiciona a lupa de consulta
          placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined}        />
        
        <InputForm
          label={<span style={{ fontWeight: 'bold' }}>Filial <span style={{ color: 'red' }}>*</span></span>}
          name="filial"
          value={filial}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setFilial(e.target.value)}
          maxLength={4}
          onSearch={() => {
            if (!empresa) {
              addNotification('warning', 'Atenção', 'Selecione primeiro uma empresa!');
              return;
            }
            setShowModalFilial(true); // Adiciona a lupa de consulta
          } } placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined}        />
        <InputForm
          label="Código OP"
          name="codigo"
          value={codigo}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setCodigo(e.target.value)}
          maxLength={10} placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined} onSearch={undefined}        />
        <BotaoPadrao type="button" label="Consultar" onClick={handleSubmit} tipo="verde" />
        <BotaoPadrao type="button" label="Exportar Excel" onClick={exportarParaExcel} />
      </div>
      {loading && (
        <div className="d-flex justify-content-center" style={{ marginTop: '1rem' }}>
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      )}
      {/* === LISTAGEM DE OPS === */}
      {ordens.length > 0 && (
        <div
          style={{
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              border: '1px solid #b0bec5',
              fontSize: '1rem',
              background: '#fff',
              minWidth: 120,
          }}
        >
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '1rem' }}>
            <thead>
              <tr style={{ background: '#e3f2fd' }}>
                <th style={{ padding: '8px', border: '1px solid #b0bec5' }}>
                  <input
                    type="checkbox"
                    checked={selecionados.length === ordens.length && ordens.length > 0}
                    onChange={toggleSelecionarTodos}
                  />
                </th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Ordem</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Empresa</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Filial</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Status</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Tipo</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Ativo</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Data Insert</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Data Update</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {ordensPaginadas.map((o) => (
                <tr
                  key={o.id}
                  style={{
                    background: ordemSelecionada?.id === o.id ? '#0d47a1' : '#fff',
                    color: ordemSelecionada?.id === o.id ? '#fff' : undefined,
                    transition: 'background 0.2s, color 0.2s',
                  }}
                >
                  <td style={{ padding: '8px', border: '1px solid #b0bec5', textAlign: 'center' }}>
                    <input
                      type="checkbox"
                      checked={selecionados.includes(o.id)}
                      onChange={() => toggleSelecionar(o.id)}
                    />
                  </td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{o.op}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{o.empresa_codigo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{o.filial_codigo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{o.status}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{o.tipo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{o.ativo ? 'Sim' : 'Não'}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{new Date(o.data_insert).toLocaleDateString()}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{new Date(o.data_update).toLocaleDateString()}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5', textAlign: 'center' }}>
                    <BotaoPadrao label="Ver Itens" onClick={() => consultarItens(o)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* === ITENS DA OP === */}
      {ordemSelecionada && (
        <div
          id="tabela-itens-op"
          style={{
            background: '#fff',
            borderRadius: 8,
            boxShadow: '0 2px 8px #0001',
            padding: '1rem',
            marginBottom: '2rem',
          }}
        >
        <div id="tabela-itens-op" style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px #0001', padding: '1rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontWeight: 'bold', color: '#1976d2' }}>
              Itens da OP - {ordemSelecionada.op}
            </h2>
            <BotaoPadrao
              label="X"
              tipo="vermelho"
              onClick={fecharItens}
              style={{
                minWidth: '16px',
                height: '12px',
                fontSize: '0.9rem',
                padding: '0 6px',
                borderRadius: '50%',
              }}
            />
          </div>
        </div>

          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '1rem' }}>
            <thead>
              <tr style={{ background: '#e3f2fd' }}>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Produto</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Descrição</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Qtd. a Receber</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Qtd. Recebida</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>UZ</th>
              </tr>
            </thead>
            <tbody>
              {itens.map((item, index) => (
                <tr key={index}>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{item.produto}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{item.descricao}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{item.quantidade_a_receber}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{item.quantidade_recebida}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{item.uz}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        
      )}
       {/* Paginação */}
          <nav aria-label="Page navigation example" style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center' }}>
            <ul className="pagination">
              {/* Botão "Previous" */}
              <li className={`page-item ${paginaAtual === 1 ? 'disabled' : ''}`}>
                <button className="page-link" onClick={handlePaginaAnterior}>Previous</button>
              </li>

              {/* Mostra até 5 páginas */}
              {Array.from({ length: Math.min(5, totalPaginas) }, (_, index) => {
                const page = index + 1;
                return (
                  <li key={page} className={`page-item ${paginaAtual === page ? 'active' : ''}`}>
                    <button className="page-link" onClick={() => handlePaginaEspecifica(page)}>{page}</button>
                  </li>
                );
              })}

              {/* Botão "Next" */}
              <li className={`page-item ${paginaAtual === totalPaginas ? 'disabled' : ''}`}>
                <button className="page-link" onClick={handleProximaPagina}>Next</button>
              </li>
            </ul>
          </nav>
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
