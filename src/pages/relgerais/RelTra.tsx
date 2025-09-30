'use client';
import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { apiClient } from '@/services/api/apiClient';
import { format } from 'date-fns'
import { useUserContext } from '@/contexts/UserContext';

import * as XLSX from 'xlsx';

import { refreshTokenIfNeeded } from '@/services/auth';

import SelectModal from '@/components/GetApi/ModalGet';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';  
import { JSX } from 'react/jsx-runtime';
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


export default function RelCli(): JSX.Element {
  const { tema } = useTheme();
  const router = useRouter();
  const [limites, setLimites] = useState<{ [key: string]: boolean }>({});
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const [dados, setDados] = useState<Dado[]>([]);

  const { empresaSelecionada, filialSelecionada } = useUserContext();
  
  const [form, setForm] = useState({
    empresa: empresaSelecionada,
    filial: filialSelecionada
  });
  
  const [filtroCodigo, setFiltroCodigo] = useState('');

  const [registrosPorPagina] = useState(10);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);

  const nomesColunas: { [key: string]: string } = {
    tra_empresa:'Empresa',	
    tra_filial: 'Filial',
    tra_codigo: 'Código Cliente',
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
    //alert(`🔍 Consultando com os filtros:\n${JSON.stringify(form, null, 2)}`);

    const endpoint = `/transportadora/?empresa=${empresa}&filial=${filial}&limit=${registrosPorPagina}&offset=${(pagina - 1) * registrosPorPagina}`;
    const resultado = await apiClient.get(endpoint);

    if (!resultado.success) {
      alert(`❌ Erro na consulta: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
      return;
    }

    const json: any[] = resultado.data.results;

    if (!Array.isArray(json)) {
      alert('A resposta da API não é um array.');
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
    console.log('🔎 Resultado da API:', dadosMapeados);
    //alert('Consulta feita com sucesso!');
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

  const colunasTabela: Coluna[] = [
    { chave: 'tra_empresa', titulo: 'Empresa' },
    { chave: 'tra_filial', titulo: 'Filial' },
    { chave: 'tra_codigo', titulo: 'Código Cliente' },
    { chave: 'tra_razao_social', titulo: 'Razão Social' },
    { chave: 'tra_nome_fantasia', titulo: 'Nome Fantasia' },
    { chave: 'tra_cnpj', titulo: 'Cnpj' },
    { chave: 'tra_ativo', titulo: 'Ativo' },
    { chave: 'tra_data_insert', titulo: 'Data Inclusão' },
    { chave: 'tra_data_update', titulo: 'Data Edição' },
  ];
  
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
        <TabelaGenerica
          colunas={colunasTabela}
          dados={dados.length > 0 ? dados : [Object.fromEntries(colunasTabela.map(col => [col.chave, '']))]}
          onEditar={() => {}}
          onDeletar={() => {}}
          camposNaoEditaveis={['tra_empresa', 'tra_filial', 'tra_codigo']}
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
  );
}
