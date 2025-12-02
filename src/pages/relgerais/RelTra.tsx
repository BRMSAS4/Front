'use client';
import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api/apiClient';
import { addNotification } from '@/components/Notificacao/notification';
import { useUserContext } from '@/contexts/UserContext';
import { JSX } from 'react/jsx-runtime';
import TabelaGenerica, { Coluna } from '@/components/TabelaGenerica/TabelaGenerica';
import { refreshTokenIfNeeded } from '@/services/auth';

import * as XLSX from 'xlsx';
import SelectModal from '@/components/GetApi/ModalGet';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';  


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


export default function RelCli(): JSX.Element {
  const router = useRouter();
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento

  const [dados, setDados] = useState<Dado[]>([]);

  const { empresaSelecionada, filialSelecionada } = useUserContext();
  
  const [form, setForm] = useState({
    empresa: empresaSelecionada,
    filial: filialSelecionada
  });
  
  const [filtroCodigo, setFiltroCodigo] = useState('');

  const [registrosPorPagina] = useState(20);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);

  const nomesColunas: { [key: string]: string } = {
    tra_empresa:'Empresa',	
    tra_filial: 'Filial',
    tra_codigo: 'Código Transportadora',
    tra_razao_social: 'Razão Social',
    tra_nome_fantasia: 'Nome Fantasia',
    tra_cnpj: 'Cnpj',
    tra_ativo: 'Ativo',
    tra_data_insert: 'Data Inclusão',
    tra_data_update: 'Data Edição',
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
      [name]: maxLength !== -1 && value.length === maxLength,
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
      const endpoint = `/transportadora/?empresa=${empresa}&filial=${filial}&limit=${registrosPorPagina}&offset=${(pagina - 1) * registrosPorPagina}`;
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

      // Mapeia os dados da API para o formato esperado pela tabela
      let dadosMapeados = json.map((item) => ({
        tra_empresa: item.empresa ?? '',
        tra_filial: item.filial ?? '',
        tra_codigo: item.codigo ?? '',
        tra_razao_social: item.razao_social ?? '',
        tra_nome_fantasia: item.nome_fantasia ?? '',
        tra_cnpj: item.cnpj ?? '',
        tra_ativo: item.ativo ? 'Sim' : 'Não',
        tra_data_insert: formatarData(item.data_insert ?? ''),
        tra_data_update: formatarData(item.data_update ?? ''),
      }));

      // Aplica filtro por código da transportadora
      if (filtroCodigo.trim()) {
        dadosMapeados = dadosMapeados.filter(item =>
          String(item.tra_codigo ?? '').toLowerCase().includes(filtroCodigo.toLowerCase())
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
        novoItem[novoNome] = item[chave];
      }
      return novoItem;
    });
    
    const planilha = XLSX.utils.json_to_sheet(dadosRenomeados);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, planilha, 'Relatório');
    XLSX.writeFile(workbook, `relatorio_${form.empresa}_${form.filial}.xlsx`);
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

  const handleAlterar = async (itemEditado: Dado) => {
    const dadosPatch: any = {};
    const registroOriginal = dados.find(d => d.tra_codigo === itemEditado.tra_codigo);

    Object.keys(itemEditado).forEach((key) => {
        if (!registroOriginal) return;
        if (itemEditado[key] !== registroOriginal[key]) {
            dadosPatch[key] = itemEditado[key];
        }
    });

    try {
        const endpoint = `/transportadora/${itemEditado.tra_codigo}/?empresa=${form.empresa}&filial=${form.filial}`;
        const result = await apiClient.patch(endpoint, dadosPatch);
        if (result.success) {
            addNotification('success', 'Sucesso', 'Alteração enviada com sucesso!');
            const updatedItem = await apiClient.get(endpoint);
            if (updatedItem.success) {
                const itemTratado = {
                    ...updatedItem.data,
                    tra_data_insert: formatarData(String(updatedItem.data.tra_data_insert)),
                    tra_data_update: formatarData(String(updatedItem.data.tra_data_update)),
                };
                setDados(prev => prev.map(d => d.tra_codigo === itemEditado.tra_codigo ? itemTratado : d));
            }
        } else {
            addNotification('warning', 'Atenção', 'Erro ao enviar alteração: ' + (result?.error || 'Erro desconhecido'));
        }
    } catch (err) {
        console.error('Erro inesperado ao enviar alteração:', err);
        addNotification('warning', 'Erro inesperado', 'Erro inesperado ao enviar alteração.');
    }
};

const handleDeletar = async (item: Dado) => {
    try {
        const endpoint = `/transportadora/${item.tra_codigo}/?empresa=${form.empresa}&filial=${form.filial}`;
        const result = await apiClient.delete(endpoint);
        if (result.success) {
            addNotification('success', 'Sucesso', 'Transportadora excluída com sucesso!');
            setDados(prev => prev.filter(d => d.tra_codigo !== item.tra_codigo));
        } else {
            addNotification('warning', 'Atenção', 'Erro ao excluir a transportadora.');
        }
    } catch (err) {
        console.error('Erro inesperado ao excluir:', err);
        addNotification('error', 'Erro inesperado', 'Erro inesperado ao excluir.');
    }
};

  const colunasTabela: Coluna[] = [
    { chave: 'tra_empresa', titulo: 'Empresa' },
    { chave: 'tra_filial', titulo: 'Filial' },
    { chave: 'tra_codigo', titulo: 'Código Transportadora' },
    { chave: 'tra_razao_social', titulo: 'Razão Social' },
    { chave: 'tra_nome_fantasia', titulo: 'Nome Fantasia' },
    { chave: 'tra_cnpj', titulo: 'Cnpj' },
    { chave: 'tra_ativo', titulo: 'Ativo' },
    { chave: 'tra_data_insert', titulo: 'Data Inclusão' },
    { chave: 'tra_data_update', titulo: 'Data Edição' },
  ];
  
  const renderizarPaginas = () => {
    const paginas = [];
    const maxPaginasVisiveis = 5;
    const inicio = Math.max(1, Math.min(paginaAtual - Math.floor(maxPaginasVisiveis / 2), totalPaginas - maxPaginasVisiveis + 1));
    const fim = Math.min(totalPaginas, inicio + maxPaginasVisiveis - 1);

    if (inicio > 1) {
      paginas.push(
        <li key="inicio" className="page-item">
          <button className="page-link" onClick={() => handleConsulta(1)}>
            1
          </button>
        </li>
      );
      if (inicio > 2) {
        paginas.push(
          <li key="inicio-ellipsis" className="page-item disabled">
            <span className="page-link">...</span>
          </li>
        );
      }
    }

    for (let i = inicio; i <= fim; i++) {
      paginas.push(
        <li key={i} className={`page-item ${paginaAtual === i ? 'active' : ''}`}>
          <button className="page-link" onClick={() => handleConsulta(i)}>
            {i}
          </button>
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
          <button className="page-link" onClick={() => handleConsulta(totalPaginas)}>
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
        Relatório Transportadora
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
            flex={undefined}
          />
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
            }}
            flex={undefined}
          />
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
          {/* Filtro por código da transportadora */}
          <InputForm
            label="Transportadora"
            name="filtroCodigo"
            value={filtroCodigo}
            onChange={e => setFiltroCodigo(e.target.value)}
            maxLength={16}
            flex={undefined}
            onSearch={undefined}
            style={{
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              border: '1px solid #b0bec5',
              fontSize: '1rem',
              width: 120
            }}
          />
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
          onEditar={handleAlterar}
          onDeletar={handleDeletar}
          desativarEdicao={true}
          desativarExclusao={true} apiEndpoint={''}      
          camposNaoEditaveis={['tra_empresa', 'tra_filial', 'tra_codigo']}
          linhaStyle={{ fontSize: '0.90rem', padding: '0.2rem 0.5rem', height: '26px' }}
        />
        <nav aria-label="Page navigation example" style={{ marginTop: '2rem', display: 'flex'}}>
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
                Next
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </form>
  );
}
