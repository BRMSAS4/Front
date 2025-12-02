'use client';
import { useEffect, useState, ChangeEvent, FormEvent } from 'react';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import TabelaGenerica, { Coluna } from '@/components/TabelaGenerica/TabelaGenerica';
import { addNotification } from '@/components/Notificacao/notification';

import Head from 'next/head';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import * as XLSX from 'xlsx';
import SelectModal from '@/components/GetApi/ModalGet';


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

export default function RelZona() {
    const [dados, setDados] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [filtroCodigo, setFiltroCodigo] = useState('');
    const [limites, setLimites] = useState<{ [key: string]: boolean }>({});
    const [paginaAtual, setPaginaAtual] = useState(1);
    const [totalPaginas, setTotalPaginas] = useState(1);
    const registrosPorPagina = 10;
    const [showModalArmazem, setShowModalArmazem] = useState(false);

    const [showModalEmpresa, setShowModalEmpresa] = useState(false);
    const [showModalFilial, setShowModalFilial] = useState(false);

    const { empresaSelecionada, filialSelecionada } = useUserContext();

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, maxLength } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: value, // Atualiza o campo correspondente no estado
    }));

    setLimites(prev => ({
      ...prev,
      [name]: maxLength !== -1 && value.length >= maxLength,
    }));
  };


  const colunasTabela: Coluna[] = [
    { chave: 'codigo', titulo: 'Código' },
    { chave: 'descricao', titulo: 'Descrição' },
    { chave: 'status', titulo: 'Status' },
    { chave: 'ativo', titulo: 'Ativo' },
    { chave: 'data_insert', titulo: 'Data Inserção' },
    { chave: 'data_update', titulo: 'Data Atualização' },
    { chave: 'empresa', titulo: 'Empresa' },
    { chave: 'filial', titulo: 'Filial' },
    { chave: 'armazem', titulo: 'Armazém' },
    { chave: 'endereco_inicial', titulo: 'Endereço Inicial' },
    { chave: 'endereco_final', titulo: 'Endereço Final' },
  ];

  
const [form, setForm] = useState({
    empresa: empresaSelecionada,
    filial: filialSelecionada,
    armazem: '',
    uz: '',
    tipoPedido: '', // Novo campo para o tipo de pedido
  });

  const handleFiltrar = () => {
    handleConsulta(1);
  };

  const handlePaginaAnterior = () => {
    if (paginaAtual > 1) {
      setPaginaAtual((prev) => prev - 1);
      handleConsulta(filtroCodigo, paginaAtual - 1);
    }
  };

  const handleProximaPagina = () => {
    if (paginaAtual < totalPaginas) {
      setPaginaAtual((prev) => prev + 1);
      handleConsulta(filtroCodigo, paginaAtual + 1);
    }
  };

  const exportarParaExcel = () => {
    if (dados.length === 0) {
      addNotification('warning', 'Atenção', 'Nenhum dado disponível para exportar.');
      return;
    }

    const planilha = XLSX.utils.json_to_sheet(dados);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, planilha, 'Relatório');
    XLSX.writeFile(workbook, 'relatorio_zonas.xlsx');
  };

  const formatarData = (data: string): string => {
    if (!data) return '';
    const d = new Date(data);
    if (isNaN(d.getTime())) return data;
    const dia = String(d.getDate()).padStart(2, '0');
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const ano = d.getFullYear();
    const horas = String(d.getHours()).padStart(2, '0');
    const minutos = String(d.getMinutes()).padStart(2, '0');
    const segundos = String(d.getSeconds()).padStart(2, '0');
    return `${dia}/${mes}/${ano} ${horas}:${minutos}:${segundos}`;
  };

  const [colunasAtuais, setColunasAtuais] = useState<Coluna[]>(colunasTabela); // Estado para colunas dinâmicas

  const handleConsulta = async (pagina: number = 1) => {
    const { empresa, filial, armazem, tipoPedido } = form;

    // Validação dos campos obrigatórios
    if (!form.empresa || !form.filial || !form.armazem) {
      addNotification('warning', 'Atenção', 'Os campos Empresa, Filial e Armazém são obrigatórios!');
      return;
    }

    setLoading(true); // Indica que o carregamento começou

    const offset = (pagina - 1) * registrosPorPagina;

    const endpoint = tipoPedido
      ? `/endereco-zona/${tipoPedido}/tipo_pedido/?empresa=${empresa}&filial=${filial}&armazem=${armazem}`
      : `/endereco-zona/?empresa=${empresa}&filial=${filial}&armazem=${armazem}`;

    try {
      const resultado = await apiClient.get(endpoint);

      if (!resultado || !resultado.data) {
        addNotification('warning', 'Atenção', '❌ Erro ao buscar dados.');
        console.error('Detalhe do erro:', resultado);
        return;
      }

      let dadosFormatados;
      let colunasDinamicas;
      let count;

      if (tipoPedido) {
        // Configuração para o endpoint por tipo de pedido
        const results = resultado.data;
        count = results.length;
        colunasDinamicas = [
          { chave: 'empresa', titulo: 'Empresa' },
          { chave: 'filial', titulo: 'Filial' },
          { chave: 'armazem', titulo: 'Armazém' },
          { chave: 'pedido_tipo', titulo: 'Tipo Pedido' },
          { chave: 'zona_separacao', titulo: 'Zona Separação' },
        ];
        dadosFormatados = results.map(item => ({
          empresa: item.empresa_codigo,
          filial: item.filial,
          armazem: item.armazem,
          pedido_tipo: item.pedido_tipo,
          zona_separacao: item.zona_separacao,
        }));
      } else {
        // Configuração para o endpoint padrão
        const { results, count: totalCount } = resultado.data;

        if (!Array.isArray(results)) {
          addNotification('warning', 'Atenção', 'A resposta da API não é um array.');
          console.error('Resposta inesperada da API:', resultado.data);
          return;
        }

        count = totalCount;
        colunasDinamicas = colunasTabela; // Usa as colunas padrão
        dadosFormatados = results.map(item => ({
          ...item,
          data_insert: item.data_insert ? formatarData(item.data_insert) : undefined,
          data_update: item.data_update ? formatarData(item.data_update) : undefined,
          status: item.status !== undefined ? (item.status ? 'Sim' : 'Não') : undefined,
          ativo: item.ativo !== undefined ? (item.ativo ? 'Sim' : 'Não') : undefined,
        }));
      }

      setDados(dadosFormatados);
      setPaginaAtual(pagina);
      setTotalPaginas(Math.ceil((count ?? 0) / registrosPorPagina));
      setColunasAtuais(colunasDinamicas); // Define as colunas dinamicamente
      //('🔎 Resultado da API:', dadosFormatados);
    } catch (error) {
      addNotification('warning', 'Atenção', '❌ Ocorreu um erro ao consultar os dados.');
      console.error('Erro ao consultar a API:', error);
    } finally {
      setLoading(false); // Finaliza o carregamento
    }
  };

  return (
    <>
      <Head>
        <title>Relatório de Zona</title>
      </Head>
      <form
        onSubmit={(e: FormEvent) => {
          e.preventDefault();
          handleFiltrar();
        }}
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
        <h1
          style={{
            fontSize: '2rem',
            fontWeight: 'bold',
            color: '#000000',
            marginBottom: '2rem',
            letterSpacing: 1,
            textShadow: '0 2px 8px #1976d222',
          }}
        >
          Relatório de Zona
        </h1>
        <div
          style={{
            display: 'flex',
            flexDirection: 'column',
            gap: '0.5rem',
            background: '#fff',
            borderRadius: '12px',
            boxShadow: '0 2px 12px #0001',
            padding: '1rem',
            alignItems: 'flex-start',
          }}
        >
          <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <InputForm
                        label={<span><b>Empresa</b><span style={{ color: 'red' }}>*</span></span>}
                        name="empresa"
                        value={form.empresa}
                        onChange={handleChange}
                        maxLength={2}
                        onSearch={() => setShowModalEmpresa(true)}
                        flex={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}          />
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
            
            
                      {/* Filial */}
                      <InputForm
                        label={<span><b>Filial</b><span style={{ color: 'red' }}>*</span></span>}
                        name="filial"
                        value={form.filial}
                        onChange={handleChange}
                        maxLength={4}
                        onSearch={() => {
                          if (!form.empresa) return alert('Selecione primeiro uma empresa!');
                          setShowModalFilial(true);
                        } }
                        flex={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}          />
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
            
        <InputForm
                  label={<span style={{ fontWeight: 'bold' }}>Armazém *</span>}
                  name="armazem"
                  value={form.armazem}
                  onChange={handleChange}
                  maxLength={16}
                  onSearch={() => setShowModalArmazem(true)} // Abre o modal para consulta
                  placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined}				/>
                {showModalArmazem && (
                  <SelectModal
                    title="Selecionar Armazém"
                    url={`http://209.97.151.222:8003/api/v1/armazem/?empresa=${form.empresa}&filial=${form.filial}`} // URL da API para buscar armazéns
                    displayField={(item) => `${(item as { codigo: string; descricao: string }).codigo} - ${(item as { codigo: string; descricao: string }).descricao}`} // Define como exibir os itens
                    onSelect={(armazem: { codigo: string; descricao: string }) => {
                      setForm((prev) => ({ ...prev, armazem: armazem.codigo })); // Atualiza o campo com o valor selecionado
                      setShowModalArmazem(false); // Fecha o modal
                    }}
                    onClose={() => setShowModalArmazem(false)} // Fecha o modal
                  />
                )}    
         <InputForm
                          label="Uz"
                          name="uz"
                          value={form.uz}
                          onChange={handleChange} // Certifique-se de que o handleChange está sendo usado
                          type="text"
                          style={{
                              padding: '0.4rem 0.7rem',
                              borderRadius: '6px',
                              border: '1px solid #b0bec5',
                              fontSize: '1rem',
                              width: 140,
                          }} placeholder={undefined} flex={undefined} maxLength={undefined} estiloColunas={undefined} onSearch={undefined}            />
            <InputForm
                          label={<span><b>Tipo Pedido</b></span>}
                          name="tipoPedido"
                          value={form.tipoPedido}
                          onChange={handleChange}
                          type="text"
                          style={{
                              padding: '0.4rem 0.7rem',
                              borderRadius: '6px',
                              border: '1px solid #b0bec5',
                              fontSize: '1rem',
                              width: 140,
                          }} placeholder={undefined} flex={undefined} maxLength={undefined} estiloColunas={undefined} onSearch={undefined}            />
            
            <BotaoPadrao label="Consultar" onClick={handleFiltrar} tipo="verde" />
            <BotaoPadrao label="Exportar Excel" onClick={exportarParaExcel} />
          </div>
        </div>
        <div
          style={{
            marginTop: '1rem',
            overflowX: 'auto',
            background: '#fff',
            borderRadius: '12px',
            boxShadow: '0 2px 12px #0001',
            padding: '1rem',
          }}
        >
          {loading && (
            <div className="d-flex justify-content-center" style={{ marginTop: '1rem' }}>
              <div className="spinner-border" role="status">
                <span className="sr-only">Loading...</span>
              </div>
            </div>
          )}
            <TabelaGenerica
              colunas={colunasAtuais} // Usa as colunas dinâmicas
              dados={dados.length > 0 ? dados : [Object.fromEntries(colunasAtuais.map((col) => [col.chave, '']))]}
              desativarEdicao={true}
              desativarExclusao={true}
              apiEndpoint={''}
              camposNaoEditaveis={['empresa', 'filial', 'codigo']}
            />
          
          <nav
            aria-label="Page navigation example"
            style={{ marginTop: '0.5rem', display: 'flex', justifyContent: 'flex-end' }}
          >
            <ul className="pagination">
              <li className={`page-item ${paginaAtual === 1 ? 'disabled' : ''}`}>
                <button className="page-link" onClick={handlePaginaAnterior} disabled={paginaAtual === 1}>
                  Previous
                </button>
              </li>
              <li className="page-item">
                <span className="page-link">
                  {paginaAtual} {/*de {totalPaginas}*/}
                </span>
              </li>
              <li className={`page-item ${paginaAtual === totalPaginas ? 'disabled' : ''}`}>
                <button className="page-link" onClick={handleProximaPagina} disabled={paginaAtual === totalPaginas}>
                  Próxima
                </button>
              </li>
            </ul>
          </nav>
        </div>
      </form>
    </>
  );
}
