'use client';
import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { format } from 'date-fns';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import { refreshTokenIfNeeded } from '@/services/auth';
import { Button } from 'react-bootstrap';

import * as XLSX from 'xlsx';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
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

interface Dado {
    selecionado?: boolean; // PARA O CHECKBOX
    cliente: string;
    armazem: string;
    tipo: string;
    codigo: string;
    observacao?: string;
    ativo: string;
    status: string;
}

interface FormData {
  empresa: string;
  filial: string;
  pedido: string;
  armazem: string;
  cliente: string;
}


export default function LibPed() {
  const { tema } = useTheme();
  const router = useRouter();

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [logPedidosBloqueados, setLogPedidosBloqueados] = useState<{ [pedido: string]: string }>({});

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const [form, setForm] = useState<FormData>({
    empresa: '',
    filial: '',
    pedido: '',
    cliente: '',
    armazem: '',
  });

    const [dados, setDados] = useState<Dado[]>([]);

    const ordemColunas: (keyof Dado)[] = [
    'selecionado',
    'codigo',
    'armazem',
    'tipo',
    'cliente',
    'observacao',
    'ativo',
    'status',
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
    };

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
  }, [form.empresa, form.filial]);

  // Valida token uma vez ao carregar a página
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

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };
  
  const handleConsulta = async () => {
    try {
      const { empresa, filial, pedido , armazem} = form;

      if (!empresa || !filial) {
        alert('Selecione empresa e filial antes de consultar.');
        return;
      }

      //alert(`🔍 Consultando com os filtros:\n${JSON.stringify(form, null, 2)}`);

      const endpoint = `/pedido/?empresa=${empresa}&filial=${filial}&tipo=${pedido}`;
      const resultado = await apiClient.get(endpoint);

      if (!resultado.success) {
        alert(`❌ Erro na consulta: ${resultado.error}`);
        console.error('Detalhe do erro:', resultado.detail);
        return;
      }

      const json = resultado.data.results;

      if (!Array.isArray(json)) {
        alert('A resposta da API não é um array.');
        console.error('Resposta inesperada da API:', json);
        return;
      }

      const dadosFormatados: Dado[] = json.map((item: any) => ({
        cliente: item.cliente,
        armazem: form.armazem,
        tipo: item.tipo,
        codigo: item.codigo,
        observacao: item.observacao,
        ativo: item.ativo ? 'Ativo' : 'Inativo',
        status: item.status,
        selecionado: false,
        filial: form.filial,
        empresa: form.empresa,
      }));

      const dadosFiltrados = dadosFormatados.filter((dado) =>
        pedido.trim() === '' ? true : dado.tipo.includes(pedido.trim())
      );

      setDados(dadosFiltrados);
    } catch (error) {
      console.error('Erro ao consultar API:', error);
      alert('Erro ao consultar API. Veja o console para detalhes.');
    }
  }; // ← fechamento final aqui

  const finalizarPedido = async () => {
    const selecionados = dados.filter(d => d.selecionado);
    //const [logPedidosBloqueados, setLogPedidosBloqueados] = useState<{ [codigo: string]: string }>({});

    //const { empresa, filial, pedido } = form;
    //console.log(selecionados,  'selecionados')

    const dadosfinais = {
      //armazem: selecionados.map(d => d.armazem),
      ...form,
      pedido: selecionados.map(d => d.codigo),
    };

    console.log(dadosfinais, 'dados finais')


    if (selecionados.length === 0) {
      alert('Selecione pelo menos um pedido para liberar.');
      return;
    }

    try {
      const respostaLog = await apiClient.post('/pedido/liberacao/', dadosfinais);
      console.log(dadosfinais, 'dados enviados')
      if (respostaLog?.data?.pedidos_bloqueados) {
        setLogPedidosBloqueados(respostaLog.data.pedidos_bloqueados);
      } else {
        setLogPedidosBloqueados({});
      }

      console.log('Resposta da API:', respostaLog);

      alert('Liberação feita com sucesso!');
      await handleConsulta();
    } catch (error) {
      console.error('Erro ao consultar API:', error);
      alert('Erro ao consultar API. Veja o console para detalhes.');
    }
  };

    const exportarParaExcel = () => {
    const dadosSelecionados = dados.filter((d) => d.selecionado);

    if (dadosSelecionados.length === 0) {
        alert('Nenhum item selecionado para exportar.');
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
                url="https://app-wms.brms.com.br/api/v1/empresa/"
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
                url={`https://app-wms.brms.com.br/api/v1/filial/?empresa=${form.empresa}`}
                displayField={(item: Filial) => `${item.codigo} - ${item.nome_fantasia}`}
                onSelect={(filial: Filial) => {
                  setForm({ ...form, filial: filial.codigo });
                  setShowModalFilial(false);
                }}
                onClose={() => setShowModalFilial(false)}
              />
            )}

            {/* Tipo Pedido */}
            <InputForm
              label="Tipo Pedido:"
              name="pedido"
              value={form.pedido}
              onChange={handleChange}
              flex={undefined}
              maxLength={undefined}
              onSearch={undefined}
            />

            <InputForm
              label="Armazem:"
              name="armazem"
              value={form.armazem}
              onChange={handleChange}
              flex={undefined}
              maxLength={undefined}
              onSearch={undefined}
            />

            <InputForm
              label="Cliente:"
              name="cliente"
              value={form.cliente}
              onChange={handleChange}
              flex={undefined}
              maxLength={undefined}
              onSearch={undefined}
            />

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
                    alert('Selecione pelo menos um pedido com status BLOQUEADO para desbloquear.');
                    return;
                  }
                  try {
                    for (const pedido of selecionados) {
                      const endpoint = `/pedido/${pedido.codigo}/?empresa=${form.empresa}&filial=${form.filial}`;
                      const payload = {
                        status: 'PENDENTE',
                      };
                      const resposta = await apiClient.patch(endpoint, payload);
                      console.log('Desbloqueio:', endpoint, payload, resposta);
                    }
                    alert('Pedidos desbloqueados com sucesso!');
                    await handleConsulta();
                  } catch (error) {
                    alert('Erro ao desbloquear pedidos. Veja o console para detalhes.');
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
                        backgroundColor: '#b7e5ff',
                        border: '1px solid #000',
                        color: '#000',
                      }}
                    >
                      {coluna === 'selecionado' ? (
                        <input
                          type="checkbox"
                          checked={dados.length > 0 && dados.every(d => d.selecionado)}
                          indeterminate={dados.some(d => d.selecionado) && !dados.every(d => d.selecionado) ? "indeterminate" : undefined}
                          onChange={e => {
                            const todosSelecionados = dados.every(d => d.selecionado);
                            setDados(dados.map(d => ({ ...d, selecionado: !todosSelecionados })));
                          }}
                          style={{ cursor: 'pointer' }}
                        />
                      ) : nomesColunas[coluna]}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {dados.map((item, index) => (
                  <tr
                    key={index}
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
                        }}
                      >
                        {coluna === 'selecionado' ? (
                          <input
                            type="checkbox"
                            checked={item.selecionado ?? false}
                            onChange={() => {
                              const novosDados = [...dados];
                              novosDados[index].selecionado = !novosDados[index].selecionado;
                              setDados(novosDados);
                            }}
                          />
                        ) : (
                          String(item[coluna] ?? '')
                        )}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Pedidos Bloqueados - log, à direita da principal */}
        <div
          className="col-xl-4"
          style={{
            background: '#fff',
            borderRadius: '12px',
            boxShadow: '0 2px 12px #0001',
            padding: '1.5rem',
            minWidth: 0,
            flex: 1, // ocupa menos espaço
            marginLeft: '0',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'flex-start',
            alignSelf: 'flex-start', // garante topo
          }}
        >
          <h2 style={{
            fontSize: '1.1rem',
            color: '#000000',
            fontWeight: 700,
            marginBottom: '1rem'
          }}>Pedidos Bloqueados:</h2>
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
        </div>
      </div>
    </form>
  );
}
