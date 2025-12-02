'use client';
import { useState, useEffect, FormEvent, ChangeEvent, SetStateAction } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import { refreshTokenIfNeeded } from '@/services/auth';
import * as XLSX from 'xlsx';
import SelectModal from '@/components/GetApi/ModalGet';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import { JSX } from 'react/jsx-runtime';
import TabelaGenerica, { Coluna } from '@/components/TabelaGenerica/TabelaGenerica';
import addNotification from '@/components/Notificacao/notification';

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

export default function RelEnd(): JSX.Element {
  const router = useRouter();

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const [limites, setLimites] = useState<{ [key: string]: boolean }>({});
  const [dados, setDados] = useState<Dado[]>([]);

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [form, setForm] = useState({
    empresa: empresaSelecionada,
    filial: filialSelecionada,
    usuario_username: '', // trocado de 'usuario' para 'usuario_username'
    email_usuario: '',
    tipo: '',
    date: '',
  });

  const [filtroNumero, setFiltroNumero] = useState('');
  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento

  // Mapeamento de nomes de colunas para exibição na tabela
  const nomesColunas: { [key: string]: string } = {
    numero: 'Número da Missão',
    empresa_codigo: 'Código Empresa',
    empresa_nome_fantasia: 'Empresa',
    filial_codigo: 'Código Filial',
    filial_nome_fantasia: 'Filial',
    ordem_separacao_codigo: 'Código Ordem',
    codigo: 'Código OS', // Adicionado o campo "Código"
    tipo: 'Tipo',
    prioridade: 'Prioridade',
    ativo: 'Ativo',
    status: 'Status',
    data_insert: 'Data de Inserção',
    data_update: 'Data de Atualização',
    usuario_username: 'Usuário',
    picking_codigo: 'Código Picking',
    endereco_codigo: 'Código Endereço',
    saldo_missao: 'Saldo Missão',
  };

  const colunasFixas = [
    'numero',
    'empresa_codigo',
    'empresa_nome_fantasia',
    'filial_codigo',
    'filial_nome_fantasia',
    'ordem_separacao_codigo',
    'codigo', // Adicionado o campo "Código"
    'tipo',
    'prioridade',
    'ativo',
    'status',
    'data_insert',
    'data_update',
    'usuario_username',
    'picking_codigo',
    'endereco_codigo',
    'saldo_missao',
  ];

  const colunasTabela: Coluna[] = [
    ...colunasFixas
      .filter((chave) => {
        // Exibe as colunas "Código Picking", "Código Endereço" e "Saldo Missão" apenas se a consulta for pelo código da missão
        if (['picking_codigo', 'endereco_codigo', 'saldo_missao'].includes(chave)) {
          return !!filtroNumero.trim(); // Mostra apenas se filtroNumero estiver preenchido
        }
        return true;
      })
      .map((chave) => ({ chave, titulo: nomesColunas[chave] || chave })),
    { chave: 'detalhes', titulo: 'Detalhes' },
  ];
      
  // Funções para PUT e DELETE
  const handleEditar = async (item: Dado) => {
    try {
      const usuarioParaEditar =
        item.usuario_username
        ?? form.usuario_username;

      const endpoint = `/missoes/${item.numero}/atribuir_usuario/`;

      if (!usuarioParaEditar) {
        // Se usuário está vazio, faz DELETE para remover o usuário da missão
        const resultado = await apiClient.delete(endpoint, {
          empresa: form.empresa,
          filial: form.filial,
        });

        if (resultado.success) {
          addNotification('success', 'Sucesso', 'Usuário removido da missão com sucesso!');
          setForm((prev) => ({
            ...prev,
            usuario_username: '',
            email_usuario: '',
          }));
          handleConsulta();
        } else {
          addNotification('danger', 'Erro', 'Erro ao remover usuário da missão: ' + resultado.error);
        }
        return;
      }

      // Se usuário preenchido, faz POST normalmente
      const resultado = await apiClient.post(endpoint, {
        empresa: form.empresa,
        filial: form.filial,
        usuario: usuarioParaEditar
      });

      if (resultado.success) {
        // Atualiza o form com os dados do retorno da API
        setForm((prev) => ({
          ...prev,
          usuario_username: resultado.data?.usuario?.username || '',
          email_usuario: resultado.data?.usuario?.email || '',
        }));
        addNotification('success', 'Sucesso', resultado.data?.mensagem || 'Missão editada com sucesso!');
        handleConsulta();
      } else {
        addNotification('danger', 'Erro', 'Erro ao editar missão: ' + resultado.data?.mensagem);
      }
    } catch (err) {
      addNotification('danger', 'Erro', 'Erro inesperado ao editar.');
    }
  };

  const handleDeletar = async (item: Dado) => {
    if (!window.confirm('Tem certeza que deseja deletar esta missão?')) return;
    try {
      const endpoint = `/missoes/${item.id}/`;
      const resultado = await apiClient.delete(endpoint);
      if (resultado.success) {
        addNotification('success', 'Sucesso', 'Missão deletada com sucesso!');
        handleConsulta(); // Atualiza dados
      } else {
        addNotification('danger', 'Erro', 'Erro ao deletar missão: ' + resultado.error);
      }
    } catch (err) {
      addNotification('danger', 'Erro', 'Erro inesperado ao deletar.');
    }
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
    setForm((prev) => ({
      ...prev,
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    }));
  }, [empresaSelecionada, filialSelecionada]);

  // Dispara a consulta automaticamente quando empresa e filial estão preenchidos
  useEffect(() => {
    if (form.empresa && form.filial) {
      handleConsulta();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Executa apenas uma vez ao montar

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    }));
  }, [empresaSelecionada, filialSelecionada]);

  // Dispara a consulta automaticamente quando empresa e filial estão preenchidos
  useEffect(() => {
    if (form.empresa && form.filial) {
      handleConsulta();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Executa apenas uma vez ao montar

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, maxLength } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setLimites((prev) => ({
      ...prev,
      [name]: maxLength !== -1 && value.length > maxLength,
    }));
  };

  // Função para formatar datas no formato dd/MM/yyyy HH:mm:ss
  const formatarData = (data: string | null): string => {
    if (!data) return '-'; // Retorna '-' se a data for nula ou vazia
    const d = new Date(data);
    if (isNaN(d.getTime())) return data; // Retorna a data original se for inválida
    const dia = String(d.getDate()).padStart(2, '0');
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const ano = d.getFullYear();
    const horas = String(d.getHours()).padStart(2, '0');
    const minutos = String(d.getMinutes()).padStart(2, '0');
    const segundos = String(d.getSeconds()).padStart(2, '0');
    return `${dia}/${mes}/${ano} ${horas}:${minutos}:${segundos}`;
  };

  // Legenda de tipos
  const legendaTipos = [
    { tipo: 'separacoes', cor: '#1976d2', texto: 'Separações', tituloModal: 'SEPARAÇÃO' },
    { tipo: 'reposicoes', cor: '#43a047', texto: 'Reposições', tituloModal: 'REPOSIÇÃO' },
    { tipo: 'enderecamentos', cor: '#fbc02d', texto: 'Endereçamentos', tituloModal: 'ENDEREÇAMENTO' },
  ];

  const handleConsulta = async () => {
    const { empresa, filial } = form;
    if (!empresa || !filial) {
      addNotification('warning', 'Atenção', 'Preencha todos os campos antes de consultar.');
      return;
    }

    let endpoint: string;
    if (filtroNumero.trim()) {
      endpoint = `/missoes/${filtroNumero}/com_itens/?empresa=${empresa}&filial=${filial}&tipo_missao=${form.tipo}`;
    } else {
      endpoint = `/missoes/?empresa=${empresa}&filial=${filial}&tipo_missao=${form.tipo}`;
    }
    setLoading(true); // Ativa o estado de carregamento
    try {
      const resultado = await apiClient.get(endpoint);
      //('🔍 Requisição para:', endpoint);

      if (!resultado.success) {
        addNotification('danger', 'Erro', `❌ Erro na consulta: ${resultado.error}`);
        console.error('Detalhe do erro:', resultado.detail);
        return;
      }

      let dadosAchatados: Dado[] = [];
      
      if (Array.isArray(resultado.data?.results)) {
        dadosAchatados = resultado.data.results.map((item: any) => ({
          numero: item.numero,
          empresa_codigo: item.empresa_codigo,
          empresa_nome_fantasia: item.empresa_nome_fantasia,
          filial_codigo: item.filial_codigo,
          filial_nome_fantasia: item.filial_nome_fantasia,
          ordem_separacao_codigo: item.ordem_separacao_codigo,
          codigo: item.codigo,
          tipo: item.tipo?.toLowerCase() === 'reposicao' ? 'reposicoes'
            : item.tipo?.toLowerCase() === 'separacao' ? 'separacoes'
            : item.tipo?.toLowerCase() === 'enderecamento' ? 'enderecamentos'
            : item.tipo?.toLowerCase(),
          prioridade: item.prioridade,
          ativo: item.ativo === true ? 'Sim' : item.ativo === false ? 'Não' : item.ativo,
          status: item.status,
          data_insert: formatarData(item.data_insert),
          data_update: formatarData(item.data_update),
          usuario_username: item.usuario_username,
          usuario_email: item.usuario_email,
          picking_codigo: filtroNumero.trim() ? item.picking_codigo : null, // Mostra apenas se filtroNumero estiver preenchido
          endereco_codigo: filtroNumero.trim() ? item.endereco_codigo : null, // Mostra apenas se filtroNumero estiver preenchido
          saldo_missao: filtroNumero.trim() ? item.saldo_missao : null, // Mostra apenas se filtroNumero estiver preenchido
        }));
      } else if (Array.isArray(resultado.data)) {
        dadosAchatados = resultado.data;
      } else if (resultado.data?.results && typeof resultado.data.results === 'object') {
        dadosAchatados = Object.values(resultado.data.results);
      } else if (
        (resultado.data?.separacoes && Array.isArray(resultado.data.separacoes)) ||
        (resultado.data?.reposicoes && Array.isArray(resultado.data.reposicoes)) ||
        (resultado.data?.enderecamentos && Array.isArray(resultado.data.enderecamentos))
      ) {
        // Consulta por número da missão
        const todosTipos = ['separacoes', 'reposicoes', 'enderecamentos'];
        const temp: Dado[] = [];
        todosTipos.forEach(tipo => {
          if (resultado.data[tipo] && Array.isArray(resultado.data[tipo])) {
            resultado.data[tipo].forEach((item: any) => {
              temp.push({
                numero: item.missao_numero,
                empresa_codigo: item.empresa_codigo,
                empresa_nome_fantasia: item.empresa_nome_fantasia,
                filial_codigo: item.filial_codigo,
                filial_nome_fantasia: item.filial_nome_fantasia,
                ordem_separacao_codigo: item.ordem_separacao_codigo,
                codigo: item.codigo,
                tipo: tipo,
                prioridade: item.prioridade,
                ativo: item.ativo === true ? 'Sim' : item.ativo === false ? 'Não' : item.ativo,
                data_insert: formatarData(item.data_insert),
                data_update: formatarData(item.data_update),
                usuario_username: item.usuario_username,
                usuario_email: item.usuario_email,
                picking_codigo: filtroNumero.trim() ? item.picking_codigo : null, // Mostra apenas se filtroNumero estiver preenchido
                endereco_codigo: filtroNumero.trim() ? item.endereco_codigo : null, // Mostra apenas se filtroNumero estiver preenchido
                saldo_missao: filtroNumero.trim() ? item.saldo_missao : null, // Mostra apenas se filtroNumero estiver preenchido
              });
            });
          }
        });
        dadosAchatados = temp;
      } else {
        addNotification('danger', 'Erro', 'A resposta da API não é um array esperado.');
        console.error('Resposta inesperada da API:', resultado.data);
        return;
      }

      setDados(dadosAchatados);
      //('🔎 Missões extraídas:', dadosAchatados);
    } catch (error) {
      console.error('Erro ao consultar API:', error);
      addNotification('danger', 'Erro', 'Erro ao consultar API. Verifique o console para mais detalhes.');
    } finally {
      setLoading(false); // Desativa o estado de carregamento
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
        novoItem[novoNome] = item[chave];
      }
      return novoItem;
    });

    const planilha = XLSX.utils.json_to_sheet(dadosRenomeados);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, planilha, 'Relatório');
    XLSX.writeFile(workbook, `missoes_${form.empresa}_${form.filial}.xlsx`);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleConsulta();
  };

  // Paginação
  const [paginaAtual, setPaginaAtual] = useState(1);
  const itensPorPagina = 20;

  // Dados paginados
  const totalPaginas = Math.ceil(dados.length / itensPorPagina);
  const dadosPaginados = dados.slice((paginaAtual - 1) * itensPorPagina, paginaAtual * itensPorPagina);

  // Estado para seleção de missões
  const [selecionados, setSelecionados] = useState<Set<number>>(new Set());

  // Função para alternar seleção de missões
  const toggleSelecionado = (numero: number) => {
    setSelecionados((prev) => {
      const novaSelecao = new Set(prev);
      if (novaSelecao.has(numero)) {
        novaSelecao.delete(numero);
      } else {
        novaSelecao.add(numero);
      }
      return novaSelecao;
    });
  };

  const [detalhesMissao, setDetalhesMissao] = useState<Dado | null>(null);
  const [itensMissao, setItensMissao] = useState<Dado[] | null>(null); // Armazena os itens do retorno do com_itens

  // Função para consultar detalhes de uma missão e exibir os dados
  const consultarDetalhes = async (numero: number) => {
    const { empresa, filial } = form;
    if (!empresa || !filial) {
      addNotification('warning', 'Atenção', 'Preencha todos os campos antes de consultar.');
      return;
    }

    const missao = dados.find((dado) => dado.numero === numero);
    if (!missao) {
      addNotification('danger', 'Erro', 'Missão não encontrada.');
      return;
    }

    const endpoint = `/missoes/${numero}/com_itens/?empresa=${empresa}&filial=${filial}`;

    setLoading(true);
    try {
      const resultado = await apiClient.get(endpoint);
      if (resultado.success) {
        setDetalhesMissao({
          id: resultado.data.id,
          numero: resultado.data.numero,
          ativo: resultado.data.ativo,
          data_insert: resultado.data.data_insert,
          data_update: resultado.data.data_update,
          empresa_codigo: resultado.data.empresa_codigo,
          filial_codigo: resultado.data.filial_codigo,
        });

        // Processa os itens com base nos arrays retornados
        const itens = [];
        if (Array.isArray(resultado.data.separacoes)) {
          resultado.data.separacoes.forEach((item: any) => {
            itens.push({
              id: item.id,
              tipo: item.tipo,
              prioridade: item.prioridade,
              ativo: item.ativo,
              data_insert: item.data_insert,
              data_update: item.data_update,
              empresa_codigo: item.empresa_codigo,
              empresa_nome_fantasia: item.empresa_nome_fantasia,
              filial_codigo: item.filial_codigo,
              filial_nome_fantasia: item.filial_nome_fantasia,
              missao_numero: item.missao_numero,
              usuario_username: item.usuario_username,
              usuario_email: item.usuario_email,
              ordem_separacao_codigo: item.ordem_separacao_codigo,
            });
          });
        }
        if (Array.isArray(resultado.data.reposicoes)) {
          resultado.data.reposicoes.forEach((item: any) => {
            itens.push({
              id: item.id,
              tipo: item.tipo,
              quantidade: item.quantidade,
              ativo: item.ativo,
              data_insert: item.data_insert,
              data_update: item.data_update,
              empresa_codigo: item.empresa_codigo,
              empresa_razao_social: item.empresa_razao_social,
              empresa_nome_fantasia: item.empresa_nome_fantasia,
              filial_codigo: item.filial_codigo,
              filial_razao_social: item.filial_razao_social,
              filial_nome_fantasia: item.filial_nome_fantasia,
              missao_numero: item.missao_numero,
              produto_codigo: item.produto_codigo,
              produto_descricao: item.produto_descricao,
              usuario_username: item.usuario_username || '-',
              usuario_email: item.usuario_email || '-',
              picking_codigo: item.picking_codigo,
              endereco_codigo: item.endereco_codigo,
              saldo_missao: item.saldo_missao,
            });
          });
        }
        if (Array.isArray(resultado.data.enderecamentos)) {
          resultado.data.enderecamentos.forEach((item: any) => {
            itens.push({
              id: item.id,
              tipo: item.tipo,
              ativo: item.ativo,
              data_insert: item.data_insert,
              data_update: item.data_update,
              empresa_codigo: item.empresa_codigo,
              empresa_nome_fantasia: item.empresa_nome_fantasia,
              filial_codigo: item.filial_codigo,
              filial_nome_fantasia: item.filial_nome_fantasia,
              missao_numero: item.missao_numero,
              usuario_username: item.usuario_username,
              usuario_email: item.usuario_email,
              endereco_codigo_origem: item.endereco_codigo_origem,
              endereco_codigo_destino: item.endereco_codigo_destino,
            });
          });
        }

        setItensMissao(itens); // Define os itens processados
        addNotification('success', 'Detalhes carregados', 'Detalhes da missão consultados com sucesso.');
      } else {
        addNotification('danger', 'Erro', `Erro ao consultar detalhes: ${resultado.error}`);
      }
    } catch (error) {
      console.error('Erro ao consultar detalhes:', error);
      addNotification('danger', 'Erro', 'Erro ao consultar detalhes. Verifique o console para mais informações.');
    } finally {
      setLoading(false);
    }
  };

  // Função para fechar os detalhes e consultar todas as missões novamente
  const fecharDetalhes = async () => {
    setDetalhesMissao(null); // Fecha os detalhes
    setItensMissao(null); // Limpa os itens
    await handleConsulta(); // Consulta geral de missões
  };

  // Form UI e tabela render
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
        color: '#080808',
        marginBottom: '2rem',
        letterSpacing: 1,
        textShadow: '0 2px 8px #1976d222'
      }}>
        Consulta e Atribuição de Missões
      </h1>

      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          background: '#fff',
          borderRadius: '16px',
          boxShadow: '0 4px 24px #0002',
          padding: '2.5rem',
          alignItems: 'flex-start',
          width: '100%',
          maxWidth: '1400px',
          boxSizing: 'border-box',
        }}
      >
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <InputForm
            label={<span style={{ fontWeight: 'bold' }}>Empresa <span style={{ color: 'red' }}>*</span></span>}
            name="empresa"
            value={form.empresa}
            onChange={handleChange}
            maxLength={2}
            onSearch={() => setShowModalEmpresa(true)}
            flex={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}
          />
          {limites.empresa && (
            <p className="text-red-600 text-sm">Limite de 2 caracteres atingido!</p>
          )}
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
            label={<span style={{ fontWeight: 'bold' }}>Filial <span style={{ color: 'red' }}>*</span></span>}
            name="filial"
            value={form.filial}
            onChange={handleChange}
            maxLength={4}
            onSearch={() => {
              if (!form.empresa) return addNotification('warning', 'Atenção', 'Selecione primeiro uma empresa!');
              setShowModalFilial(true);
            } }
            flex={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}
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

          {/* Filtro por número da missão */}
          <InputForm
            label="Número Missão"
            name="filtroNumero"
            value={filtroNumero}
            onChange={e => setFiltroNumero(e.target.value)}
            maxLength={16}
            flex={undefined}
            onSearch={undefined}
            style={{
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              border: '1px solid #b0bec5',
              fontSize: '1rem',
              width: 120
            }} placeholder={undefined} estiloColunas={undefined}          />

          <InputForm
            label="Usuário"
            name="usuario_username"
            value={form.usuario_username}
            onChange={handleChange}
            maxLength={20}
            flex={undefined}
            onSearch={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}          />
          
          <InputForm
            type='date'
            label="Data"
            name="data"
            value={form.date}
            onChange={handleChange}
            maxLength={10}
            flex={undefined}
            onSearch={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}          />

          {/* Filtro de escolha para Tipo */}
          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 140 }}>
            <label style={{ fontWeight: 500, marginBottom: 4 }}>Tipo</label>
            <select
              name="tipo"
              value={form.tipo}
              onChange={handleChange}
              style={{
                padding: '0.4rem 0.7rem',
                borderRadius: '6px',
                border: '1px solid #b0bec5',
                fontSize: '1rem',
                background: '#fff',
                minWidth: 120
              }}
            >
              <option value="">Todos</option>
              <option value="SEPARACAO">Separações</option>
              <option value="REPOSICAO">Reposições</option>
              <option value="ENDERECAMENTO">Endereçamentos</option>
            </select>
          </div>

          {/*<InputForm
            label="Email Usuário"
            name="email_usuario"
            value={form.email_usuario}
            onChange={handleChange}
            maxLength={50}
            flex={undefined}
            onSearch={undefined}
          />*/}


        </div>
        {/* Botões abaixo dos campos + legenda à direita */}
        <div style={{
          display: 'flex',
          gap: '1rem',
          alignItems: 'center',
          justifyContent: 'space-between',
          width: '100%',
        }}>
          <div style={{ display: 'flex', gap: '1rem' }}>
            <BotaoPadrao type="submit" label="Consultar" onClick={undefined} tipo='verde' />
            <BotaoPadrao type="button" label="Exportar Excel" onClick={exportarParaExcel} />
          </div>

          <div style={{
            display: 'flex',
            gap: '2rem',
            alignItems: 'center',
            fontSize: '1rem',
            fontWeight: 500,
          }}>
            {legendaTipos.map(legenda => (
              <span key={legenda.tipo} style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem'
              }}>
                <span style={{
                  display: 'inline-block',
                  width: 18,
                  height: 18,
                  borderRadius: 4,
                  background: legenda.cor,
                  marginRight: 4,
                  border: '1px solid #ccc'
                }} />
                {legenda.texto}
              </span>
            ))}
          </div>
        </div>
      </div>
        {loading && (
          <div className="d-flex justify-content-center" style={{ marginTop: '1rem' }}>
            <div className="spinner-border" role="status">
              <span className="sr-only">Loading...</span>
            </div>
          </div>
        )}
        
      <div>
        
        <div style={{ width: '100%', overflowX: 'auto' }}>
          <TabelaGenerica
            colunas={colunasTabela}
            dados={
              detalhesMissao
                ? [detalhesMissao] // Mostra apenas o cabeçalho da missão escolhida
                : dadosPaginados.map((item) => ({
                    ...item,
                    detalhes: (
                      <button
                        style={{
                          padding: '0.3rem 0.6rem',
                          borderRadius: '4px',
                          background: '#1976d2',
                          color: '#fff',
                          border: 'none',
                          cursor: 'pointer',
                        }}
                        onClick={() => consultarDetalhes(item.numero as number)}
                      >
                        Ver Detalhes
                      </button>
                    ),
                  }))
            }
            onEditar={handleEditar}
            onDeletar={handleDeletar}
            desativarExclusao={true}
            camposNaoEditaveis={[
              'data_insert',
              'data_update',
              'numero',
              'codigo',
              'empresa_codigo',
              'empresa_nome_fantasia',
              'filial_codigo',
              'filial_nome_fantasia',
              'ordem_separacao_codigo',
              'prioridade',
              'ativo',
              'tipo',
            ]}
            linhaStyle={{ fontSize: '0.85rem', padding: '0.3rem 0.5rem', height: '28px' }}
            legendaTipos={legendaTipos}
            renderCampo={(coluna, valor, item) => {
              // Estiliza o campo "tipo" conforme legenda
              if (coluna.chave === 'tipo') {
                const legenda = legendaTipos.find((l) => l.tipo === valor);
                return (
                  <span
                    style={{
                      background: legenda?.cor || '#ccc',
                      color: '#fff',
                      fontWeight: 600,
                      borderRadius: 4,
                      padding: '2px 12px',
                      textAlign: 'center',
                      letterSpacing: 1,
                      minWidth: 110,
                      display: 'inline-block',
                    }}
                    title={legenda?.tituloModal || valor}
                  >
                    {legenda?.texto || valor}
                  </span>
                );
              }
              return valor;
            }}
            
          />
        {/* Paginação Bootstrap */}
        {totalPaginas > 1 && (
          <nav aria-label="Page navigation example" style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
            <ul className="pagination">
              {/* Botão "Previous" no início */}
              <li className={`page-item${paginaAtual === 1 ? ' disabled' : ''}`}>
                <button
                  className="page-link"
                  type="button"
                  disabled={paginaAtual === 1}
                  onClick={() => paginaAtual > 1 && setPaginaAtual(paginaAtual - 1)}
                >
                  Previous
                </button>
              </li>
              {/* Lógica de paginação dinâmica */}
              {Array.from({ length: Math.min(5, totalPaginas) }, (_, i) => {
                const startPage = Math.max(1, paginaAtual - 2); // Define o início do intervalo
                const page = startPage + i;
                if (page > totalPaginas) return null; // Não exibe páginas além do total
                return (
                  <li key={page} className={`page-item${paginaAtual === page ? ' active' : ''}`}>
                    <button
                      className="page-link"
                      type="button"
                      onClick={() => setPaginaAtual(page)}
                    >
                      {page}
                    </button>
                  </li>
                );
              })}
              {/* Botão "Next" */}
              <li className={`page-item${paginaAtual === totalPaginas ? ' disabled' : ''}`}>
                <button
                  className="page-link"
                  type="button"
                  disabled={paginaAtual === totalPaginas}
                  onClick={() => paginaAtual < totalPaginas && setPaginaAtual(paginaAtual + 1)}
                >
                  Next
                </button>
              </li>
              {/* Botão "Previous" duplicado no final */}
            </ul>
          </nav>
        )}
        </div>
      </div>

      {/* Exibição dos detalhes da missão escolhida */}
      {detalhesMissao && (
        <div
          style={{
            marginTop: '2rem',
            padding: '1.5rem',
            background: '#ffffff',
            borderRadius: '8px',
            boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)',
            width: '100%',
            margin: '2rem auto',
          }}
        >
          <h3 style={{ marginBottom: '1rem', fontWeight: 'bold', fontSize: '1.5rem', textAlign: 'center' }}>
            Detalhes da Missão
          </h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1rem' }}>
            <tbody>
              {Object.entries(detalhesMissao).map(([chave, valor]) => (
                <tr key={chave} style={{ borderBottom: '1px solid #ddd' }}>
                  <td style={{ padding: '0.8rem', fontWeight: 'bold', textTransform: 'capitalize', width: '40%' }}>
                    {nomesColunas[chave] || chave}
                  </td>
                  <td style={{ padding: '0.8rem', color: '#555' }}>
                    {['data_insert', 'data_update'].includes(chave) ? formatarData(valor as string) : valor !== null && valor !== undefined ? valor.toString() : '-'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {itensMissao && itensMissao.length > 0 && (
            <div>
              <h4 style={{ marginBottom: '1rem', fontWeight: 'bold', fontSize: '1.2rem' }}>Itens da Missão</h4>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
                {itensMissao.map((item, index) => (
                  <div
                    key={index}
                    style={{
                      flex: '1 1 calc(50% - 1rem)',
                      background: '#f9f9f9',
                      border: '1px solid #ddd',
                      borderRadius: '8px',
                      padding: '1rem',
                      boxSizing: 'border-box',
                    }}
                  >
                    <p><strong>ID:</strong> {item.id}</p>
                    <p><strong>Tipo:</strong> {item.tipo}</p>
                    {item.tipo === 'SEPARACAO' && (
                      <>
                        <p><strong>Prioridade:</strong> {item.prioridade}</p>
                        <p><strong>Ordem de Separação:</strong> {item.ordem_separacao_codigo}</p>
                      </>
                    )}
                    {item.tipo === 'REPOSICAO' && (
                      <>
                        <p><strong>Quantidade:</strong> {item.quantidade}</p>
                        <p><strong>Produto Código:</strong> {item.produto_codigo}</p>
                        <p><strong>Produto Descrição:</strong> {item.produto_descricao}</p>
                        <p><strong>Código Picking:</strong> {item.picking_codigo}</p>
                        <p><strong>Código Endereço:</strong> {item.endereco_codigo}</p>
                        <p><strong>Saldo Missão:</strong> {item.saldo_missao}</p>
                      </>
                    )}
                    {item.tipo === 'ENDERECAMENTO' && (
                      <>
                        <p><strong>Endereço Origem:</strong> {item.endereco_codigo_origem}</p>
                        <p><strong>Endereço Destino:</strong> {item.endereco_codigo_destino}</p>
                      </>
                    )}
                    <p><strong>Ativo:</strong> {item.ativo ? 'Sim' : 'Não'}</p>
                    <p><strong>Data de Inserção:</strong> {formatarData(item.data_insert)}</p>
                    <p><strong>Data de Atualização:</strong> {formatarData(item.data_update)}</p>
                    <p><strong>Código Empresa:</strong> {item.empresa_codigo}</p>
                    <p><strong>Empresa:</strong> {item.empresa_nome_fantasia}</p>
                    <p><strong>Código Filial:</strong> {item.filial_codigo}</p>
                    <p><strong>Filial:</strong> {item.filial_nome_fantasia}</p>
                    <p><strong>Usuário:</strong> {item.usuario_username || '-'}</p>
                    <p><strong>Email Usuário:</strong> {item.usuario_email || '-'}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
          <div style={{ textAlign: 'center', marginTop: '1rem' }}>
            <button
              style={{
                padding: '0.6rem 1.2rem',
                borderRadius: '4px',
                background: '#d9534f',
                color: '#fff',
                border: 'none',
                cursor: 'pointer',
                fontSize: '1rem',
              }}
              onClick={fecharDetalhes} // Fecha os detalhes e consulta geral
            >
              Fechar
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
