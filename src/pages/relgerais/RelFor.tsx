'use client';
import { useState, useEffect, FormEvent, ChangeEvent, SetStateAction } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api/apiClient';
import { addNotification } from '@/components/Notificacao/notification';
import { useUserContext } from '@/contexts/UserContext';
import { JSX } from 'react/jsx-runtime';
import { refreshTokenIfNeeded } from '@/services/auth';

import * as XLSX from 'xlsx';
import SelectModal from '@/components/GetApi/ModalGet';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';  
import TabelaGenerica, { Coluna } from '@/components/TabelaGenerica/TabelaGenerica';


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

export default function RelFor(): JSX.Element {
  const colunasTabela: Coluna[] = [
    { chave: 'for_empresa', titulo: 'Empresa' },
    { chave: 'for_filial', titulo: 'Filial' },
    { chave: 'for_codigo', titulo: 'Código Fornecedor' },
    { chave: 'for_razao_social', titulo: 'Razão Social' },
    { chave: 'for_nome_fantasia', titulo: 'Nome Fantasia' },
    { chave: 'for_cnpj', titulo: 'Cnpj' },
    { chave: 'for_ativo', titulo: 'Ativo' },
    { chave: 'for_data_insert', titulo: 'Data Inclusão' },
    { chave: 'for_data_update', titulo: 'Data Edição' },
  ];
  //const { tema } = useTheme();
  const router = useRouter();
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [loading, setLoading] = useState(false);

  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [limites, setLimites] = useState<{ [key: string]: boolean }>({});
  const [empresa, setEmpresa] = useState<string>(empresaSelecionada);
  const [filial, setFilial] = useState<string>(filialSelecionada);
  const [dados, setDados] = useState<Dado[]>([]);
  const [filtroFornecedor, setFiltroFornecedor] = useState('');

  const [form, setForm] = useState({
    empresa: empresaSelecionada,
    filial: filialSelecionada
  });

  const [registrosPorPagina] = useState(10);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);

  const nomesColunas: { [key: string]: string } = {
    for_empresa:'Empresa',	
    for_filial: 'Filial',
    for_codigo: 'Código Fornecedor',
    for_razao_social: 'Razão Social',
    for_nome_fantasia: 'Nome Fantasia',
    for_cnpj: 'Cnpj',
    for_ativo: 'Ativo',
    for_data_insert: 'Data Inclusão',
    for_data_update: 'Data Edição',
  };

  useEffect(() => {
    const validarToken = async () => {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        addNotification('warning', 'Atenção', 'Sessão expirada. Faça login novamente.');
        router.push('/');
      }
    };
    validarToken();
  }, [router]);

  // Atualiza form com empresa e filial do contexto quando mudam
  useEffect(() => {
    setForm({
      empresa: empresaSelecionada,
      filial: filialSelecionada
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
    const { empresa, filial } = form;

    if (!empresa || !filial) {
      addNotification('warning', 'Atenção', 'Os campos Empresa e Filial são obrigatórios.');
      return;
    }

    setLoading(true); // Indica que o carregamento começou

    try {
      const endpoint = `/fornecedor/?empresa=${empresa}&filial=${filial}&limit=${registrosPorPagina}&offset=${(pagina - 1) * registrosPorPagina}`;
      const resultado = await apiClient.get(endpoint);

      if (!resultado.success) {
        addNotification('warning', 'Atenção', `❌ Erro na consulta: ${resultado.error}`);
        console.error('Detalhe do erro:', resultado.detail);
        return;
      }

      const json: any[] = resultado.data.results;

      if (!Array.isArray(json)) {
        addNotification('warning', 'Atenção', 'A resposta da API não é um array.');
        console.error('Resposta inesperada da API:', json);
        return;
      }

      let dadosMapeados = json.map((item) => ({
        for_empresa: item.empresa_codigo ?? '',
        for_filial: item.filial_codigo ?? '',
        for_codigo: item.codigo ?? '',
        for_razao_social: item.razao_social ?? item.empresa_razao_social ?? '',
        for_nome_fantasia: item.nome_fantasia ?? item.empresa_nome_fantasia ?? '',
        for_cnpj: item.cnpj ?? '',
        for_ativo: item.ativo ? 'Sim' : 'Não',
        for_data_insert: formatarData(item.data_insert ?? ''),
        for_data_update: formatarData(item.data_update ?? ''),
      }));

      // Aplica filtro por fornecedor
      if (filtroFornecedor.trim()) {
        dadosMapeados = dadosMapeados.filter(item =>
          String(item.for_codigo ?? '').toLowerCase().includes(filtroFornecedor.toLowerCase()) ||
          String(item.for_razao_social ?? '').toLowerCase().includes(filtroFornecedor.toLowerCase()) ||
          String(item.for_nome_fantasia ?? '').toLowerCase().includes(filtroFornecedor.toLowerCase())
        );
      }

      setDados(dadosMapeados);
      setPaginaAtual(pagina);
      setTotalPaginas(Math.ceil(resultado.data.count / registrosPorPagina));
    } catch (error) {
      console.error('Erro ao consultar API:', error);
      addNotification('danger', 'Erro', 'Erro ao consultar os dados. Tente novamente.');
    } finally {
      setLoading(false); // Finaliza o carregamento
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
      addNotification('warning', 'Atenção', 'Nenhum dado disponível para exportar.');
      return;
    }

    const dadosRenomeados = dados.map((item) => {
      const novoItem: { [key: string]: string | number | boolean | null } = {};
      for (const chave in item) {
        const novoNome = nomesColunas[chave] || chave;
        let valor = item[chave];
        if (chave === 'for_data_insert' || chave === 'for_data_update') {
          valor = formatarData(String(valor ?? ''));
        }
        novoItem[novoNome] = valor;
      }
      return novoItem;
    });
    
    const planilha = XLSX.utils.json_to_sheet(dadosRenomeados);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, planilha, 'Relatório');
    XLSX.writeFile(workbook, `relatorio_${empresa}_${filial}.xlsx`);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleConsulta();
  };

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

  const colunas = dados.length > 0 ? Object.keys(dados[0]) : [];
  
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
        color: '#000000',
        marginBottom: '2rem',
        letterSpacing: 1,
        textShadow: '0 2px 8px #1976d222'
      }}>
        Relatório Fornecedor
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
            label={
              <>
                <span style={{ fontWeight: 'bold', color: '#000' }}>Empresa</span>{' '}
                <span style={{ color: 'red' }}>*</span>
              </>
            }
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
            label={
              <>
                <span style={{ fontWeight: 'bold', color: '#000' }}>Filial</span>{' '}
                <span style={{ color: 'red' }}>*</span>
              </>
            }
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
          {/* Filtro por fornecedor */}
          <InputForm
            label="Fornecedor"
            name="filtroFornecedor"
            value={filtroFornecedor}
            onChange={(e: { target: { value: SetStateAction<string>; }; }) => setFiltroFornecedor(e.target.value)}
            maxLength={32}
            flex={undefined}
            onSearch={undefined}
            style={{
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              border: '1px solid #b0bec5',
              fontSize: '1rem',
              width: 140
            }} placeholder={undefined} estiloColunas={undefined}          />
        </div>
        <div style={{
          display: 'flex',
          gap: '0.5rem',
        }}>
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
          dados={dados.length > 0 ? dados : [Object.fromEntries(colunasTabela.map(col => [col.chave, '']))]}
          onEditar={() => {}}
          onDeletar={() => {}}
                    desativarEdicao={true}
          desativarExclusao={true} apiEndpoint={''}        
          camposNaoEditaveis={['for_empresa', 'for_filial', 'for_codigo']}
          linhaStyle={{ fontSize: '0.90rem', padding: '0.2rem 0.5rem', height: '26px' }}
        />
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
                 {paginaAtual} {/*de {totalPaginas}*/}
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
  );
}
