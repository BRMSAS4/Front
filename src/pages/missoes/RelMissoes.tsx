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

  const nomesColunas: { [key: string]: string } = {
    numero: 'Número da Missão',
    empresa_codigo: 'Código Empresa',
    empresa_nome_fantasia: 'Empresa',
    filial_codigo: 'Código Filial',
    filial_nome_fantasia: 'Filial',
    ordem_separacao_codigo: 'Código Ordem Separação',
    tipo: 'Tipo',
    prioridade: 'Prioridade',
    ativo: 'Ativo',
    data_insert: 'Data de Inserção',
    data_update: 'Data de Atualização',
    usuario_username: 'Usuário',
    //usuario_email: 'Email Usuário',
  };

  const colunasFixas = [
    'numero',
    'empresa_codigo',
    'empresa_nome_fantasia',
    'filial_codigo',
    'filial_nome_fantasia',
    'ordem_separacao_codigo',
    'tipo',
    'prioridade',
    'ativo',
    'data_insert',
    'data_update',
    'usuario_username',
    //Usuário'usuario_email',
  ];

  const colunasTabela: Coluna[] = colunasFixas.map((chave) => ({ chave, titulo: nomesColunas[chave] || chave }));
      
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

  const formatarData = (data: string) => {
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
      endpoint = `/missoes/${filtroNumero}/com_itens/?empresa=${empresa}&filial=${filial}`;
    } else {
      endpoint = `/missoes/?empresa=${empresa}&filial=${filial}`;
    }

    const resultado = await apiClient.get(endpoint);
    console.log('🔍 Requisição para:', endpoint);

    if (!resultado.success) {
      addNotification('danger', 'Erro', `❌ Erro na consulta: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
      return;
    }

    let dadosAchatados: Dado[] = [];
    if (Array.isArray(resultado.data?.results)) {
      // Consulta geral: já está no formato esperado
      dadosAchatados = resultado.data.results.map((item: any) => ({
        numero: item.numero,
        empresa_codigo: item.empresa_codigo,
        empresa_nome_fantasia: item.empresa_nome_fantasia,
        filial_codigo: item.filial_codigo,
        filial_nome_fantasia: item.filial_nome_fantasia,
        ordem_separacao_codigo: item.ordem_separacao_codigo,
        tipo: item.tipo?.toLowerCase() === 'reposicao' ? 'reposicoes'
          : item.tipo?.toLowerCase() === 'separacao' ? 'separacoes'
          : item.tipo?.toLowerCase() === 'enderecamento' ? 'enderecamentos'
          : item.tipo?.toLowerCase(), // normaliza para legenda
        prioridade: item.prioridade,
        ativo: item.ativo === true ? 'Sim' : item.ativo === false ? 'Não' : item.ativo,
        data_insert: formatarData(item.data_insert),
        data_update: formatarData(item.data_update),
        usuario_username: item.usuario_username,
        usuario_email: item.usuario_email,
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
              tipo: tipo,
              prioridade: item.prioridade,
              ativo: item.ativo === true ? 'Sim' : item.ativo === false ? 'Não' : item.ativo,
              data_insert: formatarData(item.data_insert),
              data_update: formatarData(item.data_update),
              usuario_username: item.usuario_username,
              usuario_email: item.usuario_email,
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
    console.log('🔎 Missões extraídas:', dadosAchatados);
    //alert('Consulta feita com sucesso!');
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
            flex={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}          />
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
              <option value="separacoes">Separações</option>
              <option value="reposicoes">Reposições</option>
              <option value="enderecamentos">Endereçamentos</option>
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

      <div
        style={{
          marginTop: '2rem',
          overflowX: 'auto',
          background: '#fff',
          borderRadius: '16px',
          boxShadow: '0 4px 24px #0002',
          padding: '2.5rem',
          width: '100%',
          maxWidth: '1400px', // um pouco maior que 12 colunas padrão
          minWidth: 0,
          boxSizing: 'border-box',
        }}
      >
        <div style={{ width: '100%', overflowX: 'auto' }}>
          <TabelaGenerica
            colunas={colunasTabela}
            dados={dadosPaginados}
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
              'tipo'
              // Removido 'usuario_username' para permitir edição
            ]}
            linhaStyle={{ fontSize: '0.85rem', padding: '0.3rem 0.5rem', height: '28px' }}
            legendaTipos={legendaTipos}
            renderCampo={(coluna, valor, item) => {
              // Estiliza o campo "tipo" conforme legenda
              if (coluna.chave === 'tipo') {
                const legenda = legendaTipos.find(l => l.tipo === valor);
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
                      display: 'inline-block'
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
        </div>
        {/* Paginação Bootstrap */}
        {totalPaginas > 1 && (
          <nav aria-label="Page navigation example" style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
            <ul className="pagination">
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
              {/* Atualizar a lógica de paginação para exibir até 5 páginas com botão "..." */}
              {Array.from({ length: Math.min(5, totalPaginas) }, (_, i) => {
                const page = i + 1;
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
              {totalPaginas > 5 && paginaAtual < totalPaginas - 2 && (
                <>
                  <li className="page-item disabled">
                    <span className="page-link">...</span>
                  </li>
                  <li className={`page-item${paginaAtual === totalPaginas ? ' active' : ''}`}>
                    <button
                      className="page-link"
                      type="button"
                      onClick={() => setPaginaAtual(totalPaginas)}
                    >
                      {totalPaginas}
                    </button>
                  </li>
                </>
              )}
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
            </ul>
          </nav>
        )}
      </div>
    </form>
  );
}
