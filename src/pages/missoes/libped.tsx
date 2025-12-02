'use client';
import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import { refreshTokenIfNeeded } from '@/services/auth';
import { ReactNotifications } from 'react-notifications-component';
import addNotification from '@/components/Notificacao/notification';

import { Button } from 'react-bootstrap';

import * as XLSX from 'xlsx';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import SelectModal from '@/components/GetApi/ModalGet';
import React from 'react';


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

interface Dado { 
    selecionado?: boolean; // PARA O CHECKBOX
    cliente: string;
    armazem: string;
    tipo: string;
    codigo: string;
    observacao?: string;
    ativo: string;
    status: string;
    data_insert?: string; // Novo campo para data de inserção
    expandir?: string; // Adicionada para corresponder ao uso em ordemColunas
}

interface FormData {
  empresa: string;
  filial: string;
  pedido: string;
  armazem: string;
  cliente: string;
  analise?: boolean;
  status?: string; // Novo filtro
  data?: string;   // Novo filtro
  codigo?: string; // Novo filtro
}

const estiloItemTH = {
  backgroundColor: '#c7e3ff',
  border: '1px solid #000',
  padding: '0.4rem',
};

const estiloItemTD = {
  border: '1px solid #ccc',
  padding: '0.4rem',
};


export default function LibPed() {
  const router = useRouter();

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [logPedidosBloqueados, setLogPedidosBloqueados] = useState<{ [pedido: string]: string }>({});

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [showModalArmazem, setShowModalArmazem] = useState(false);
  const [linhasAbertas, setLinhasAbertas] = useState<{ [codigo: string]: boolean }>({});

  const [form, setForm] = useState<FormData>({
    empresa: '',
    filial: '',
    pedido: '',
    cliente: '',
    armazem: '',
  });

    const [dados, setDados] = useState<Dado[]>([]);
    const [analiseData, setAnaliseData] = useState<any[]>([]); // Inicializar como array vazio

    const ordemColunas: (keyof Dado)[] = [
    'selecionado',
    'codigo',
    'armazem',
    'tipo',
    'cliente',
    'observacao',
    'ativo',
    'status',
    'data_insert', 
    'expandir'// Adicionada a nova coluna
    ];

    const nomesColunas: { [key: string]: string } = {
        flag:'selecionado',
        codigo: 'Código',
        armazem: 'Armazém',
        tipo: 'Tipo',
        cliente: 'Cliente',
        observacao: 'Observação',
        ativo: 'ativo',
        status: 'status',
        selecionado: 'Selecionado',
        data_insert: 'Data de Inclusão', // Nome da nova coluna
        expandir: '',
    };

  // Atualiza form com empresa e filial do contexto quando mudam
  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    }));
  }, [empresaSelecionada, filialSelecionada]);

  {/*} Dispara a consulta automaticamente quando empresa e filial estão preenchidos
  useEffect(() => {
    if (form.empresa && form.filial) {
      handleConsulta();
    }
  }, [form.empresa, form.filial]);*/}

  // Valida token uma vez ao carregar a página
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

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  
  const handleCheckboxChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, checked } = e.target; // Usar "checked" para checkboxes
    setForm((prev) => ({
      ...prev,
      [name]: checked, // Atualizar o estado com o valor booleano
    }));
    // //(prev,  'teste'); // Removido porque 'prev' não está disponível aqui
  };


  // Função para formatar a data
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

  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento

  const handleConsulta = async () => {
    try {
        const { empresa, filial, pedido, armazem, status, data, codigo } = form;

        setLoading(true); // Indica que o carregamento começou

        // Monta os query params dinamicamente
        const queryParams = new URLSearchParams();
        queryParams.append('empresa', empresa);
        queryParams.append('filial', filial);
        if (pedido) queryParams.append('tipo', pedido);
        if (armazem) queryParams.append('armazem', armazem);
        if (codigo) queryParams.append('codigo', codigo);
        if (status) queryParams.append('status', status); // Adiciona "status" apenas se não estiver vazio

        const endpoint = `/pedido/?${queryParams.toString()}`; // Constrói a URL com os query params

        const resultado = await apiClient.get(endpoint);

        if (!resultado.success) {
            addNotification('danger', 'Erro na consulta', resultado.error);
            console.error('Detalhe do erro:', resultado.detail);
            return;
        }

        let json = resultado.data.results;

        // Verifica se o retorno é um único objeto (caso de filtro por código)
        if (codigo && !Array.isArray(json)) {
            json = [resultado.data]; // Transforma o objeto em um array
        }

        if (!Array.isArray(json)) {
            addNotification('danger', 'Erro', 'A resposta da API não é um array.');
            console.error('Resposta inesperada da API:', json);
            return;
        }

        const dadosFormatados: Dado[] = json.map((item: any) => ({
            cliente: item.cliente,
            armazem: item.armazem || form.armazem, // Garante que o armazém do retorno seja usado, ou o do formulário
            tipo: item.tipo,
            codigo: item.codigo,
            observacao: item.observacao,
            ativo: item.ativo ? 'Ativo' : 'Inativo',
            status: item.status,
            data_insert: formatarData(item.data_insert), // Formata a data de inserção
            selecionado: false,
            filial: form.filial,
            empresa: form.empresa,
            expandir: '', // Necessário para a coluna de expansão
            itens: item.items || [], // Adiciona os itens do pedido
        }));

        setDados(dadosFormatados);

        // Se o código foi filtrado, força a exibição na primeira página
        if (codigo) {
            setPaginaAtual(1);
        }
    } catch (error) {
        console.error('Erro ao consultar API:', error);
        addNotification('danger', 'Erro', 'Erro ao consultar API. Veja o console para detalhes.');
    } finally {
        setLoading(false); // Finaliza o carregamento
    }
}; // ← fechamento final aqui

  const finalizarPedido = async () => {
    const selecionados = dados.filter(d => d.selecionado);

    ////('Itens selecionados:', selecionados); // Adicionado // para exibir os itens selecionados

    const dadosfinais = {
      ...form,
      pedido: selecionados.map(d => d.codigo),
    };

    if (selecionados.length === 0){
      addNotification('warning', 'Erro', 'Selecione pelo menos um pedido para liberar.');
      return;
    }

    try {
      const respostaLog = await apiClient.post('/pedido/liberacao/', dadosfinais);
      if (respostaLog?.data?.pedidos_bloqueados) {
        setLogPedidosBloqueados(respostaLog.data.pedidos_bloqueados);
      } else {
        setLogPedidosBloqueados({});
      }

      addNotification('success', 'Sucesso', 'Liberação feita com sucesso!');
      await handleConsulta();
    } catch (error) {
      console.error('Erro ao consultar API:', error);
      addNotification('danger', 'Erro', 'Erro ao consultar API. Veja o console para detalhes.');
    }
  };

    const exportarParaExcel = () => {
    const dadosSelecionados = dados.filter((d) => d.selecionado);

    //(dadosSelecionados); 

    if (dadosSelecionados.length === 0) {
        addNotification('warning', 'Erro', 'Nenhum item selecionado para exportar.');
        return;
    }

    const dadosRenomeados = dadosSelecionados.map((item) => {
        const novoItem: { [key: string]: string } = {};
        ordemColunas.forEach((chave) => {
        if (chave !== 'selecionado') {
            const nome = nomesColunas[chave] || chave;
            novoItem[nome] = String(item[chave] ?? '');
        }
        });
        return novoItem;
    });

    const planilha = XLSX.utils.json_to_sheet(dadosRenomeados);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, planilha, 'Relatório');
    XLSX.writeFile(workbook, 'pedidos_selecionados.xlsx');
    };


  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleConsulta();
  };

  const fetchAnaliseData = async () => {
    //(form.analise);
    try {
      const response = await apiClient.get('/analise/data'); // Substituir pelo endpoint correto
      setAnaliseData(response.data);
    } catch (error) {
      console.error('Erro ao buscar dados de análise:', error);
    }
  };

  // Buscar dados de análise quando o checkbox for marcado
  useEffect(() => {
    if (form.analise) {
      fetchAnaliseData();
    }
  }, [form.analise]);

  // Lógica de paginação
  const [paginaAtual, setPaginaAtual] = useState(1);
  const itensPorPagina = 20; // Alterado para exibir 20 itens por página
  const totalPaginas = Math.ceil(dados.length / itensPorPagina);

  const handleExpandirPedido = async (codigo: string) => {
    try {
        const { empresa, filial } = form;

        if (!form.empresa || !form.filial) {
            addNotification('warning', 'Erro', 'Selecione empresa e filial antes de expandir o pedido.');
            return;
        }

        // Verifica se a linha já está aberta
        if (linhasAbertas[codigo]) {
            setLinhasAbertas((prev) => ({
                ...prev,
                [codigo]: false,
            }));
            return; // Impede execução adicional
        }

        const endpoint = `/pedido/${codigo}/?empresa=${empresa}&filial=${filial}`;
        const resultado = await apiClient.get(endpoint);

        if (!resultado.success) {
            addNotification('danger', 'Erro na consulta', resultado.error);
            console.error('Detalhe do erro:', resultado.detail);
            return; // Impede execução adicional
        }

        const pedidoAtualizado = resultado.data;

        // Atualiza o estado para incluir os itens retornados
        setDados((prevDados) =>
            prevDados.map((pedido) =>
                pedido.codigo === codigo
                    ? { 
                        ...pedido, 
                        itens: pedidoAtualizado.itens.map((item: any) => ({
                            descricao: item.descricao,
                            marca: item.marca,
                            produto: item.produto,
                            ean: item.ean,
                            preco_sugerido: parseFloat(item.preco_sugerido), // Converte para número
                            quantidade: parseInt(item.quantidade, 10), // Converte para número
                        })) || [], 
                        hidden: false 
                    }
                    : { ...pedido, hidden: true } // Esconde os outros pedidos
            )
        );

        setLinhasAbertas((prev) => ({
            ...prev,
            [codigo]: true,
        }));
    } catch (error) {
        console.error('Erro ao consultar itens do pedido:', error);
        addNotification('danger', 'Erro', 'Erro ao consultar itens do pedido. Veja o console para detalhes.');
    }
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
        Liberação Pedido Venda
      </h1>

      {/* FORMULÁRIO SUPERIOR */}
      <div className="row" style={{ marginBottom: '2rem' }}>
        <div className="col-xl-12">
          <div style={{
            display: 'flex',
            gap: '1rem',
            flexWrap: 'wrap',
            background: '#fff',
            borderRadius: '12px',
            boxShadow: '0 2px 12px #0001',
            padding: '1.5rem',
            alignItems: 'center'
          }}>
            {/* Empresa */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ fontWeight: 'bold', color: '#000' }}>
                Empresa <span style={{ color: 'red' }}>*</span>
              </label>
              <InputForm
              label=""
              name="empresa"
              value={form.empresa}
              onChange={handleChange}
              maxLength={2}
              onSearch={() => setShowModalEmpresa(true)}
              flex={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}              />
            </div>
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
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ fontWeight: 'bold', color: '#000' }}>
                Filial <span style={{ color: 'red' }}>*</span>
              </label>
              <InputForm
              label=""
              name="filial"
              value={form.filial}
              onChange={handleChange}
              maxLength={4}
              onSearch={() => {
                if (!form.empresa) return addNotification('warning', 'Atenção', 'Selecione primeiro uma empresa!');
                setShowModalFilial(true);
              } }
              flex={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}              />
            </div>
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

            {/* Armazém */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ fontWeight: 'bold', color: '#000' }}>
                Armazém <span style={{ color: 'red' }}>*</span>
              </label>
              <InputForm
              label=""
              name="armazem"
              value={form.armazem}
              onChange={handleChange}
              onSearch={() => setShowModalArmazem(true)}
              flex={undefined}
              maxLength={5} placeholder={undefined} style={undefined} estiloColunas={undefined}               />
            </div>
            {/* Novo campo: Código */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ fontWeight: 'bold', color: '#000' }}>
                Código:
              </label>
              <InputForm
              label=""
              name="codigo"
              value={form.codigo || ''}
              onChange={handleChange}
              flex={undefined}
              maxLength={6}
              onSearch={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}              />
            </div>
            {/* Tipo Pedido */}
            <InputForm
            label="Tipo Pedido:"
            name="pedido"
            value={form.pedido}
            onChange={handleChange}
            flex={undefined}
            maxLength={10}
            onSearch={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}            />

            <InputForm
            label="Cliente:"
            name="cliente"
            value={form.cliente}
            onChange={handleChange}
            flex={undefined}
            maxLength={6}
            onSearch={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}            />

            {/* Novo campo: Status */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ fontWeight: 'bold', color: '#000' }}>
                Status:
              </label>
              <select
                name="status"
                value={form.status || ''}
                onChange={handleChange}
                style={{ padding: '0.5rem', borderRadius: '4px', border: '1px solid #ccc' }}
              >
                <option value="">Todos</option>
                <option value="liberado">Liberado</option>
                <option value="pendente">Pendente</option>
                <option value="bloqueado">Bloqueado</option>
              </select>
            </div>

            {/* Novo campo: Data */}
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <label style={{ fontWeight: 'bold', color: '#000' }}>
                Data:
              </label>
              <InputForm
              label=""
              name="data"
              type="date"
              value={form.data || ''}
              onChange={handleChange}
              flex={undefined}
              maxLength={undefined}
              onSearch={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}              />
            </div>
            
            <label style={{ fontWeight: 'bold', color: '#000' }}>
              Análise:
            </label>
            <InputForm
            label=""
            name="analise"
            value={form.analise}
            type="checkbox"
            onChange={handleCheckboxChange} // Usar a função corrigida
            flex={undefined}
            maxLength={undefined}
            onSearch={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}            />

            {/* Botões */}
            <div
              style={{
                display: 'flex',
                gap: '1rem',
                justifyContent: 'flex-start', // alinhado à esquerda
                transform: 'scale(0.90)',
                marginLeft: -25
              }}
            >
              <Button type="submit" className="btn btn-success">
                Consultar
              </Button>

              <Button
                type="button"
                className="btn btn-warning"
                onClick={(e) => {
                  e.preventDefault();
                  finalizarPedido();
                }}
              >
                Liberar Pedido
              </Button>

              <Button type="button" className="btn btn-primary" onClick={exportarParaExcel}>
                Exportar Excel
              </Button>
              <Button
                type="button"
                className="btn btn-danger"
                onClick={async () => {
                  const selecionados = dados.filter(d => d.selecionado && d.status === 'BLOQUEADO');
                  if (selecionados.length === 0) {
                    addNotification(
                      'warning',
                      'Atenção',
                      'Selecione pelo menos um pedido com status BLOQUEADO para desbloquear.'
                    );
                    return;
                  }
                  try {
                    for (const pedido of selecionados) {
                      const endpoint = `/pedido/${pedido.codigo}/?empresa=${form.empresa}&filial=${form.filial}`;
                      const payload = {
                        status: 'PENDENTE',
                      };
                      const resposta = await apiClient.patch(endpoint, payload);
                      //('Desbloqueio:', endpoint, payload, resposta);
                    }
                    addNotification('success', 'Sucesso', 'Pedidos desbloqueados com sucesso!');
                    await handleConsulta();
                  } catch (error) {
                 addNotification(
                      'warning',
                      'Atenção',
                      'Erro ao desbloquear pedidos. Veja o console para detalhes.'
                    );
                    console.error('Erro PATCH:', error);
                  }
                }}
              >
                Debloquear Pedido
              </Button>
            </div>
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
      {/* TABELAS LADO A LADO */}
      <div
        className="row mt-4"
        style={{
          display: 'flex',
          flexDirection: 'row',
          gap: '2rem',
          alignItems: 'flex-start', // garante alinhamento no topo
        }}
      >
        {/* Tabela principal - 8 colunas */}
        <div
          className="col-xl-8"
          style={{
            background: '#fff',
            borderRadius: '12px',
            boxShadow: '0 2px 12px #0001',
            padding: '1.5rem',
            minWidth: 0,
            flex: 2, // ocupa mais espaço
          }}
        >
          <h2 style={{
            fontSize: '1.3rem',
            color: '#000000',
            fontWeight: 700,
            marginBottom: '1rem'
          }}>Pedidos:</h2>
          <div style={{ overflowX: 'auto', borderRadius: '5px', border: '1px solid #1976d2' }}>
            <table className="tabela-liberacao" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr>
                  {ordemColunas.map((coluna, index) => (
                  <th
                    key={index}
                    style={{
                      padding: '0.5rem',
                      backgroundColor: '#bee3f8',
                      border: '1px solid #000',
                      color: '#000',
                      textAlign: 'center'
                    }}
                  >
                    {coluna === 'selecionado' ? (
                      <input
                        type="checkbox"
                        checked={dados.length > 0 && dados.every(d => d.selecionado)}
                        indeterminate={
                          dados.some(d => d.selecionado) &&
                          !dados.every(d => d.selecionado)
                            ? 'indeterminate'
                            : undefined
                        }
                        onChange={() => {
                          const todosSelecionados = dados.every(d => d.selecionado);
                          setDados(dados.map(d => ({ ...d, selecionado: !todosSelecionados })));
                        }}
                        style={{ cursor: 'pointer' }}
                      />
                    ) : coluna === 'expandir' ? (
                      '+'   // ESTE É O ÍCONE DO HEADER
                    ) : (
                      nomesColunas[coluna] // TODAS AS OUTRAS COLUNAS
                    )}
                  </th>
                ))}

                </tr>
              </thead>
            <tbody>
              {dados
                .slice((paginaAtual - 1) * itensPorPagina, paginaAtual * itensPorPagina)
                .map((item, index) => {
                  const globalIndex = (paginaAtual - 1) * itensPorPagina + index;

                  return (
                    <React.Fragment key={globalIndex}>
                      {/* Linha principal */}
                      <tr
                        style={{
                          backgroundColor: index % 2 === 0 ? '#f9f9f9' : '#ffffff',
                          borderBottom: '1px solid #ddd',
                          color: '#000',
                        }}
                      >
                        {ordemColunas.map((coluna, idx) => (
                          <td
                            key={idx}
                            style={{
                              padding: '0.5rem',
                              borderRight: '1px solid #ccc',
                              textAlign: 'left',
                              ...(coluna === 'status' && item[coluna] === 'PENDENTE'
                                ? { backgroundColor: '#fff3cd' }
                                : coluna === 'status' && item[coluna] === 'LIBERADO'
                                ? { backgroundColor: '#d4edda' }
                                : {}),
                            }}
                          >
                            {/* COLUNA EXPANDIR */}
                            {coluna === 'expandir' ? (
                              <input
                                type="checkbox"
                                checked={linhasAbertas[item.codigo] || false}
                                onChange={() => handleExpandirPedido(item.codigo)} // Alterado de onClick para onChange
                                style={{
                                  cursor: 'pointer',
                                  transform: 'scale(1.2)',
                                }}
                              />
                            ) : coluna === 'selecionado' ? (
                              /* Checkbox */
                              <input
                                type="checkbox"
                                checked={item.selecionado ?? false}
                                onChange={() => {
                                  const novos = [...dados];
                                  novos[globalIndex].selecionado =
                                    !novos[globalIndex].selecionado;
                                  setDados(novos);
                                }}
                              />
                            ) : (
                              /* Colunas padrões */
                              String(item[coluna] ?? '')
                            )}
                          </td>
                        ))}
                      </tr>

                      {/* LINHA EXPANDIDA → aparece somente quando clicar no + */}
                      {linhasAbertas[item.codigo] && (
                        <tr>
                          <td
                            colSpan={ordemColunas.length}
                            style={{
                              background: '#eef7ff',
                              borderBottom: '1px solid #ccc',
                              padding: '1rem',
                            }}
                          >
                            {/* TABELA INTERNA DE ITENS */}
                            <strong>Itens do pedido {item.codigo}</strong>

                            {Array.isArray(item.itens) && item.itens.length > 0 ? (
                              <table
                                style={{
                                  width: '100%',
                                  marginTop: '0.8rem',
                                  borderCollapse: 'collapse',
                                }}
                              >
                                <thead>
                                  <tr>
                                    <th style={estiloItemTH}>Produto</th>
                                    <th style={estiloItemTH}>Descrição</th>
                                    <th style={estiloItemTH}>Quantidade</th>
                                    <th style={estiloItemTH}>Preço</th>
                                  </tr>
                                </thead>
                                <tbody>
                                  {item.itens.map((it, i) => (
                                    <tr key={i}>
                                      <td style={estiloItemTD}>{it.produto}</td>
                                      <td style={estiloItemTD}>{it.descricao}</td>
                                      <td style={estiloItemTD}>{it.quantidade}</td>
                                      <td style={estiloItemTD}>{it.preco_sugerido}</td>
                                    </tr>
                                  ))}
                                </tbody>
                              </table>
                            ) : (
                              <p style={{ marginTop: '0.5rem' }}>Nenhum item encontrado.</p>
                            )}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
            </tbody>

            </table>
          </div>

          {/* Paginação Bootstrap */}
          <nav aria-label="Page navigation example" style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
            <ul className="pagination">
              <li className={`page-item${paginaAtual === 1 ? ' disabled' : ''}`}>
                <button
                  className="page-link"
                  onClick={() => {
                    setPaginaAtual((prev) => Math.max(prev - 1, 1));
                  }}
                >
                  Previous
                </button>
              </li>
              {Array.from({ length: Math.min(5, totalPaginas) }, (_, i) => {
                const pagina = i + 1 + Math.max(0, Math.min(totalPaginas - 5, paginaAtual - 3));
                return (
                  <li key={pagina} className={`page-item${paginaAtual === pagina ? ' active' : ''}`}>
                    <button
                      className="page-link"
                      onClick={() => {
                        setPaginaAtual(pagina);
                      }}
                    >
                      {pagina}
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
                      onClick={() => {
                        setPaginaAtual(totalPaginas);
                      }}
                    >
                      {totalPaginas}
                    </button>
                  </li>
                </>
              )}
              <li className={`page-item${paginaAtual === totalPaginas ? ' disabled' : ''}`}>
                <button
                  className="page-link"
                  onClick={() => {
                    setPaginaAtual((prev) => Math.min(prev + 1, totalPaginas));
                  }}
                >
                  Next
                </button>
              </li>
            </ul>
          </nav>
        </div>

        {/* Seção condicional: Pedidos Bloqueados ou Análise */}
        <div
          className="col-xl-4"
          style={{
            background: '#fff',
            borderRadius: '12px',
            boxShadow: '0 2px 12px #0001',
            padding: '1.5rem',
            minWidth: 0,
            flex: 1,
            marginLeft: '0',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-start',
            alignSelf: 'flex-start',
          }}
        >
          {form.analise ? (
            <>
              <h2 style={{
                fontSize: '1.1rem',
                color: '#000000',
                fontWeight: 700,
                marginBottom: '1rem'
              }}>
                Análise
              </h2>
              <div style={{ overflowX: 'auto', borderRadius: '5px', border: '1px solid #1976d2' }}>
                <table className="tabela-analise" style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ padding: '0.5rem', backgroundColor: '#b7e5ff', border: '1px solid #000' }}>Campo</th>
                      <th style={{ padding: '0.5rem', backgroundColor: '#b7e5ff', border: '1px solid #000' }}>Valor</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Array.isArray(analiseData) && analiseData.length > 0 ? ( // Verificar se é um array e se possui itens
                      analiseData.map((item, index) => (
                        <tr key={index}>
                          <td style={{ padding: '0.5rem', border: '1px solid #ccc' }}>{item.campo}</td>
                          <td style={{ padding: '0.5rem', border: '1px solid #ccc' }}>{item.valor}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan={2} style={{ padding: '0.5rem', border: '1px solid #ccc', textAlign: 'center' }}>
                          Nenhum dado de análise disponível.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </>
          ) : (
            <>
              <h2 style={{
                fontSize: '1.1rem',
                color: '#000000',
                fontWeight: 700,
                marginBottom: '1rem'
              }}>
                Pedidos Bloqueados Log:
              </h2>
              <div style={{ overflowX: 'auto', borderRadius: '5px', border: '1px solid #1976d2' }}>
                <table className="tabela-liberacao" style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr>
                      <th style={{ padding: '0.5rem', backgroundColor: '#b7e5ff', border: '1px solid #000' }}>Pedido</th>
                      <th style={{ padding: '0.5rem', backgroundColor: '#b7e5ff', border: '1px solid #000' }}>Motivo</th>
                    </tr>
                  </thead>
                  <tbody>
                    {Object.entries(logPedidosBloqueados).map(([pedido, motivo], index) => (
                      <tr key={index}>
                        <td style={{ padding: '0.5rem', border: '1px solid #ccc' }}>{pedido}</td>
                        <td style={{ padding: '0.5rem', border: '1px solid #ccc' }}>{motivo}</td>
                      </tr>
                    ))}
                    {Object.keys(logPedidosBloqueados).length === 0 && (
                      <tr>
                        <td colSpan={2} style={{ padding: '0.5rem', border: '1px solid #ccc', textAlign: 'center' }}>
                          Nenhum log de pedido bloqueado.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            {showModalArmazem && (
                    <SelectModal
                      title="Selecionar Armazém"
                      url={`http://209.97.151.222:8003/api/v1/armazem/?empresa=${form.empresa}&filial=${form.filial}`} // URL da API para buscar armazéns
                      displayField={(item) =>
                        `${(item as { codigo: string; descricao: string }).codigo} - ${(item as { codigo: string; descricao: string }).descricao}`
                      } // Define como exibir os itens
                      onSelect={(armazem: { codigo: string; descricao: string }) => {
                        setForm((prev) => ({ ...prev, armazem: armazem.codigo })); // Atualiza o campo com o valor selecionado
                        setShowModalArmazem(false); // Fecha o modal
                      }}
                      onClose={() => setShowModalArmazem(false)} // Fecha o modal
                    />
                  )}
            </>
          )}
        </div>
      </div>
    </form>
  );
}