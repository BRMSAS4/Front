'use client';
import { useState, useEffect, FormEvent, ChangeEvent, SetStateAction } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import { format } from 'date-fns'
import { JSX } from 'react/jsx-runtime';
import { refreshTokenIfNeeded } from '@/services/auth';
import addNotification from '@/components/Notificacao/notification';

import * as XLSX from 'xlsx'
import Link from 'next/link';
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

export default function RelCli(): JSX.Element {
  const colunasTabela: Coluna[] = [
    { chave: 'cli_empresa', titulo: 'Empresa' },
    { chave: 'cli_filial', titulo: 'Filial' },
    { chave: 'cli_codigo', titulo: 'Código Cliente' },
    { chave: 'cli_loja', titulo: 'Loja' },
    { chave: 'cli_tipo', titulo: 'Tipo' },
    { chave: 'cli_razao_social', titulo: 'Razão Social' },
    { chave: 'cli_nome_fantasia', titulo: 'Nome Fantasia' },
    { chave: 'cli_cnpj', titulo: 'Cnpj' },
    { chave: 'cli_incricao_estadual', titulo: 'Inscrição Estadual' },
    { chave: 'cli_endereco', titulo: 'Endereço' },
    { chave: 'cli_numero', titulo: 'Número' },
    { chave: 'cli_complemento', titulo: 'Complemento' },
    { chave: 'cli_cep', titulo: 'Cep' },
    { chave: 'cli_bairro', titulo: 'Bairro' },
    { chave: 'cli_municipio', titulo: 'Municipio' },
    { chave: 'cli_estado', titulo: 'Estado' },
    { chave: 'cli_observacao', titulo: 'Observação' },
    { chave: 'cli_email', titulo: 'Email' },
    { chave: 'cli_telefone', titulo: 'Telefone' },
    { chave: 'cli_ativo', titulo: 'Ativo' },
    //{ chave: 'cli_data_insert', titulo: 'Data Inclusão' },
    //{ chave: 'cli_data_update', titulo: 'Data Edição' },
  ];
  const { tema } = useTheme();
  const router = useRouter();
  const [limites, setLimites] = useState<{ [key: string]: boolean }>({});

  //const [empresa, setEmpresa] = useState<string>('');
  //const [filial, setFilial] = useState<string>('');
  const [dados, setDados] = useState<Dado[]>([]);

  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [empresa, setEmpresa] = useState<string>(empresaSelecionada);
  const [filial, setFilial] = useState<string>(filialSelecionada);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const [form, setForm] = useState({
    empresa: empresaSelecionada,
    filial: filialSelecionada
  });

  const [filtroCodigo, setFiltroCodigo] = useState('');

  const [registrosPorPagina] = useState(20);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);

  const nomesColunas: { [key: string]: string } = {
    cli_empresa:'Empresa',	
    cli_filial: 'Filial',
    cli_codigo: 'Código Cliente',
    cli_loja: 'Loja',
    cli_tipo: '	Tipo',
    cli_razao_social: 'Razão Social',
    cli_nome_fantasia: 'Nome Fantasia',
    cli_cnpj: 'Cnpj',
    cli_incricao_estadual: 'Inscrição Estadual', 
    cli_endereco: 'Endereço',
    cli_numero: 'Número',
    cli_complemento: 'Complemento',
    cli_cep: 'Cep',
    cli_bairro: 'Bairro',
    cli_municipio: 'Municipio',
    cli_estado: 'Estado',
    cli_observacao: 'Observação',
    cli_email: 'Email',
    cli_telefone: 'Telefone',
    cli_ativo: 'Ativo',
    cli_data_insert: 'Data Inclusão',
    cli_data_update: 'Data Edição',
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

  // Dispara a consulta automaticamente apenas na primeira montagem
  useEffect(() => {
    // Consulta só uma vez ao montar
    if (empresaSelecionada && filialSelecionada) {
      setForm({
        empresa: empresaSelecionada,
        filial: filialSelecionada
      });
      handleConsulta();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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

    const endpoint = `/cliente/?empresa=${empresa}&filial=${filial}&limit=${registrosPorPagina}&offset=${(pagina - 1) * registrosPorPagina}`;
    const resultado = await apiClient.get(endpoint);

    if (!resultado.success) {
      addNotification('warning', 'Atenção', 'Nenhum dado encontrado para o relatório.');
      console.error('Detalhe do erro:', resultado.detail);
      return;
    }

    const json: Dado[] = resultado.data.results;

    if (!Array.isArray(json)) {
      addNotification('warning', 'Atenção', 'A resposta da API não é um array.');
      addNotification('warning', 'Resposta inesperada da API:', json);
      return;
    }

    // Mapeia os dados da API para o formato esperado pela tabela
    let dadosMapeados = json.map((item) => ({
      cli_empresa: item.empresa_codigo ?? '',
      cli_filial: item.filial_codigo ?? '',
      cli_codigo: item.codigo ?? '',
      cli_loja: item.loja ?? '',
      cli_tipo: item.tipo ?? '',
      cli_razao_social: item.razao_social ?? item.empresa_razao_social ?? '',
      cli_nome_fantasia: item.nome_fantasia ?? item.empresa_nome_fantasia ?? '',
      cli_cnpj: item.cnpj ?? '',
      cli_incricao_estadual: item.incricao_estadual ?? '',
      cli_endereco: item.endereco ?? '',
      cli_numero: item.numero ?? '',
      cli_complemento: item.complemento ?? '',
      cli_cep: item.cep ?? '',
      cli_bairro: item.bairro ?? '',
      cli_municipio: item.municipio ?? '',
      cli_estado: item.estado ?? '',
      cli_observacao: item.observacao ?? '',
      cli_email: item.email ?? '',
      cli_telefone: item.telefone ?? '',
      cli_ativo: item.ativo ? 'Sim' : 'Não', // Formatando o campo `cli_ativo`
      cli_data_insert: item.data_insert ?? '',
      cli_data_update: item.data_update ?? '',
    }));

    // Aplica filtro por código do cliente
    if (filtroCodigo.trim()) {
      dadosMapeados = dadosMapeados.filter(item =>
        String(item.cli_codigo ?? '').toLowerCase().includes(filtroCodigo.toLowerCase())
      );
    }

    setDados(dadosMapeados);
    setPaginaAtual(pagina);
    setTotalPaginas(Math.ceil(resultado.data.count / registrosPorPagina));
    //console.log('🔎 Resultado da API:', dadosMapeados);
    //alert('Consulta feita com sucesso!');
  };

    const formatarData = (data: string): string => {
      const parsedDate = new Date(data);
      if (isNaN(parsedDate.getTime())) return data;
      return format(parsedDate, 'dd/MM/yyyy HH:mm');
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

  const renderizarPaginas = () => {
    const paginas = [];
    const maxPaginasVisiveis = 5;
    const inicio = Math.max(1, paginaAtual - Math.floor(maxPaginasVisiveis / 2));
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
        <li key={i} className={`page-item ${i === paginaAtual ? 'active' : ''}`}>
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
            Relatório Cliente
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
                {/* Filtro por código do cliente */}
                <InputForm
                  label="Cliente"
                  name="filtroCodigo"
                  value={filtroCodigo}
                  onChange={(e: { target: { value: SetStateAction<string>; }; }) => setFiltroCodigo(e.target.value)}
                  maxLength={16}
                  flex={undefined}
                  onSearch={undefined}
                  style={{
                    padding: '0.4rem 0.7rem',
                    borderRadius: '6px',
                    border: '1px solid #b0bec5',
                    fontSize: '1rem',
                    width: 140
                  }}
                  placeholder={undefined} estiloColunas={undefined}                />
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
              overflowY: 'auto', // Adiciona barra de rolagem vertical
              maxHeight: '400px', // Define uma altura máxima para a tabela
              background: '#fff',
              borderRadius: '12px',
              boxShadow: '0 2px 12px #0001',
              padding: '1rem'
            }}>
                <TabelaGenerica
                  colunas={colunasTabela}
                  dados={dados.length > 0 ? dados : [Object.fromEntries(colunasTabela.map(col => [col.chave, '']))]}
                  camposNaoEditaveis={[]}
                  onEditar={() => {}} // Função neutra
                  onDeletar={() => {}} // Função neutra
                  apiEndpoint="" // Endpoint vazio
                  desativarEdicao={true}
                  desativarExclusao={true}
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
