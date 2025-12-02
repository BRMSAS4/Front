'use client';
import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { format } from 'date-fns';
import { Button } from 'react-bootstrap';
import { useUserContext } from '@/contexts/UserContext';
import { refreshTokenIfNeeded } from '@/services/auth';
import { JSX } from 'react/jsx-runtime';
import { PieChart } from 'react-minimal-pie-chart';

import * as XLSX from 'xlsx';
import Link from 'next/link';
import SelectModal from '@/components/GetApi/ModalGet';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';  
import TabelaGenerica, { Coluna } from '@/components/TabelaGenerica/TabelaGenerica';
import React from 'react';
import dynamic from 'next/dynamic';
import {apiClient } from '@/services/api/apiClient';
import addNotification from '@/components/Notificacao/notification';

// Carregar o componente Chart dinamicamente para evitar problemas com SSR
const ChartApex = dynamic(() => import('react-apexcharts'), { ssr: false });

interface Dado {
  codigo: string;
  nota_fiscal: string;
  status: string;
  tipo: string;
  data_insert: string;
  produto: string;
  quantidade_a_receber: number;
  quantidade_recebida: number;
  uz: string;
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

export default function RelRec(): JSX.Element {
  const router = useRouter();
  const [limites, setLimites] = useState<{ [key: string]: boolean }>({});

  const { empresaSelecionada, filialSelecionada } = useUserContext();
  //const [empresa, setEmpresa] = useState<string>(empresaSelecionada);
  //const [filial, setFilial] = useState<string>(filialSelecionada);
  
  const [notaFiscal, setNotaFiscal] = useState<string>('');
  const [produto, setProduto] = useState<string>('');
  const [dados, setDados] = useState<Dado[]>([]);
  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  
  const totalReceber = dados.reduce((sum, d) => sum + d.quantidade_a_receber, 0);
  const totalRecebido = dados.reduce((sum, d) => sum + d.quantidade_recebida, 0);
  const totalPendentes = totalReceber - totalRecebido;

  const totalRecebidoReal = Math.min(totalRecebido, totalReceber);
  const restanteReal = Math.max(totalReceber - totalRecebido, 0);

  const pieData = [
    { title: 'Conferência', value: totalRecebidoReal, color: '#e43e33'},
    { title: 'Recebido', value: restanteReal, color: '#67fc59'},
  ];

  const [form, setForm] = useState({
    empresa: empresaSelecionada,
    filial: filialSelecionada,
    nota_fiscal: ''
  });

  const nomesColunas: { [key: string]: string } = {
    codigo: 'Código',
    nota_fiscal: 'Nota Fiscal',
    status: 'Status',
    tipo: 'Tipo',
    data_insert: 'Data',
    produto: 'Produto',
    quantidade_a_receber: 'Quantidade a Receber',
    quantidade_recebida: 'Quantidade Recebida',
    uz: 'Uz',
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
    setForm({
      empresa: empresaSelecionada,
      filial: filialSelecionada,
      nota_fiscal: form.nota_fiscal,
    });
  }, [empresaSelecionada, filialSelecionada]);

  // Dispara a consulta automaticamente quando empresa e filial estão preenchidos
  useEffect(() => {
    if (form.empresa && form.filial) {
      handleConsulta(false); // consulta sem alert
    }
  }, [form.empresa, form.filial]);

  // Atualiza automaticamente a cada 60s
  useEffect(() => {
    const intervalo = setInterval(() => {
      if (form.empresa && form.filial) {
        handleConsulta(false); 
      }
    }, 100000);//ajustar time

    return () => clearInterval(intervalo);
  }, [form.empresa, form.filial, notaFiscal, produto]);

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

    
  const handleConsulta = async (mostrarAlert: boolean = true) => {
  const filtros = { empresa: form.empresa, filial: form.filial, notaFiscal, produto };

  setLoading(true); // Indica que o carregamento começou

  try {
    const token = localStorage.getItem('accessToken');
    const url = `http://209.97.151.222:8003/api/v1/recebimento/?empresa=${form.empresa}&filial=${form.filial}`;

    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        Authorization: token ? `Bearer ${token}` : '',
      },
    });

    if (!response.ok) {
      if (mostrarAlert) {
        addNotification('danger', 'Erro na consulta', `Erro na consulta: ${response.status}`);
      }
      return;
    }

    const json = await response.json();

    if (!Array.isArray(json.results)) {
      if (mostrarAlert) {
        addNotification('danger', 'Erro', 'A resposta da API não contém um array válido em "results".');
      }
      console.error('Resposta inesperada:', json);
      return;
    }

    const dadosFormatados: Dado[] = json.results.flatMap((item: any) =>
      item.itens.map((it: any) => ({
        codigo: item.codigo,
        nota_fiscal: item.nota_fiscal,
        status: item.status,
        tipo: item.tipo,
        data_insert: formatarData(item.data_insert),
        produto: it.produto,
        quantidade_a_receber: it.quantidade_a_receber,
        quantidade_recebida: it.quantidade_recebida,
        uz: it.uz,
      }))
    );

    const dadosFiltrados = dadosFormatados.filter((dado) => {
      const filtroNF = notaFiscal.trim() === '' || dado.nota_fiscal.includes(notaFiscal.trim());
      const filtroProduto = produto.trim() === '' || dado.produto.toLowerCase().includes(produto.trim().toLowerCase());
      return filtroNF && filtroProduto;
    });

    setDados(dadosFiltrados);

    //('🔎 Resultado formatado:', dadosFormatados);
    if (mostrarAlert) {
      addNotification('success', 'Consulta', 'Consulta feita com sucesso!');
    }
  } catch (error) {
    console.error('Erro ao consultar API:', error);
    if (mostrarAlert) {
      addNotification('warning', 'Erro', 'Erro ao consultar API. Veja o console para detalhes.');
    }
  } finally {
    setLoading(false); // Finaliza o carregamento
  }
  };

  const validarCamposObrigatorios = (): boolean => {
    if (!form.empresa) {
      addNotification('warning', 'Atenção', 'O campo Empresa é obrigatório.');
      return false;
    }

    if (!form.filial) {
      addNotification('warning', 'Atenção', 'O campo Filial é obrigatório.');
      return false;
    }

    return true;
  };

  const finalizarRecebimento = async () => {
    if (!validarCamposObrigatorios()) {
      return;
    }

    if (!notaFiscal) {
      addNotification('warning', 'Atenção', 'Por favor, preencha a nota fiscal para a finalização do Recebimento!');
      return;
    }

    try {
      const response = await apiClient.patch(
        `/recebimento/${notaFiscal}/?empresa=${form.empresa}&filial=${form.filial}`,
        {
          status: "Finalizado",
        }
      );

      if (response.success) {
        addNotification('success', 'Sucesso', 'Finalização do recebimento realizada com sucesso!');
        try {
          const consultaResponse = await apiClient.get(
            `/recebimento/?empresa=${form.empresa}&filial=${form.filial}`
          );

          if (consultaResponse.success) {
            const json = consultaResponse.data;

            if (Array.isArray(json.results)) {
              const dadosAtualizados: Dado[] = json.results.flatMap((item: any) =>
                item.itens.map((it: any) => ({
                  codigo: item.codigo,
                  nota_fiscal: item.nota_fiscal,
                  status: item.status,
                  tipo: item.tipo,
                  data_insert: formatarData(item.data_insert),
                  produto: it.produto,
                  quantidade_a_receber: it.quantidade_a_receber,
                  quantidade_recebida: it.quantidade_recebida,
                  uz: it.uz,
                }))
              );

              setDados(dadosAtualizados);
              addNotification('success', 'Sucesso', 'Status atualizado com sucesso!');
            } else {
              addNotification('danger', 'Erro', 'Erro ao atualizar status: Resposta inesperada da API.');
            }
          } else {
            addNotification('danger', 'Erro', `Erro ao atualizar status: ${consultaResponse.error || 'Erro desconhecido'}`);
          }
        } catch (error) {
          console.error('Erro ao atualizar status:', error);
          addNotification('danger', 'Erro', 'Erro ao atualizar status. Veja o console para detalhes.');
        }
      } else {
        addNotification('danger', 'Erro', `Erro na finalização: ${response.error || 'Erro desconhecido'}`);
      }
    } catch (error) {
      console.error('Erro ao finalizar recebimento:', error);
      addNotification('danger', 'Erro', 'Erro ao finalizar recebimento. Veja o console para detalhes.');
    }
  };

  const formatarData = (data: string): string => {
    try {
      const parsedDate = new Date(data);
      if (isNaN(parsedDate.getTime())) return data; // Retorna o valor original se não for uma data válida

      // Ajusta o fuso horário para garantir a exibição correta
      const localDate = new Date(parsedDate.getTime() - parsedDate.getTimezoneOffset() * 60000);
      return format(localDate, 'dd/MM/yyyy HH:mm');//HH:mm
    } catch {
      return data; // Retorna o valor original em caso de erro
    }
  };

  const exportarParaExcel = () => {
    if (dados.length === 0) {
      alert('Nenhum dado disponível para exportar.');
      return;
    }

    const dadosRenomeados = dados.map((item) => {
      const novoItem: { [key: string]: string | number | boolean | null } = {};
      
      (Object.keys(item) as (keyof Dado)[]).forEach((chave) => {
        const novoNome = nomesColunas[chave] || chave; 
        const valor = item[chave];

        if (typeof valor === 'string' && chave.toLowerCase().includes('data')) {
          novoItem[novoNome] = formatarData(valor);
        } else {
          novoItem[novoNome] = valor;
        }
      });

      return novoItem;
    });

    const planilha = XLSX.utils.json_to_sheet(dadosRenomeados);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, planilha, 'Relatório');
    XLSX.writeFile(workbook, `relatorio_${form.empresa}_${form.filial}.xlsx`);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (validarCamposObrigatorios()) {
      handleConsulta();
    }
  };

  function ChartApexWrapper({ totalRecebidoReal, restanteReal }: { totalRecebidoReal: number; restanteReal: number }) {
    const themeColorRgb = (getComputedStyle(document.body).getPropertyValue('--bs-app-theme-rgb')).trim();
    const themeFont = (getComputedStyle(document.body).getPropertyValue('--bs-body-font-family')).trim();
    const indigoRgb = (getComputedStyle(document.body).getPropertyValue('--bs-pink-rgb')).trim();
    const pinkRgb = (getComputedStyle(document.body).getPropertyValue('--bs-indigo-rgb')).trim();
    const orangeRgb = (getComputedStyle(document.body).getPropertyValue('--bs-warning-rgb')).trim();
    const bodyColor = (getComputedStyle(document.body).getPropertyValue('--bs-body-color')).trim();

    const pieChartOptions = {
      dataLabels: { dropShadow: { enabled: false, top: 1, left: 1, blur: 1, opacity: 1 } },
      stroke: { show: false },
      colors: [
        `rgba(${pinkRgb}, .75)`,
        `rgba(${orangeRgb}, .75)`,
        `rgba(${themeColorRgb}, .75)`,
        `rgba(${indigoRgb}, .75)`
      ],
      labels: ['Recebido', 'Pendente'],
      legend: { fontFamily: themeFont, labels: { colors: bodyColor } },
      title: {
        text: 'Recebimento',
        style: { fontSize: '14px', fontWeight: 'bold', fontFamily: themeFont, color: bodyColor }
      }
    };

    const pieChartData = [totalRecebidoReal, restanteReal];

    return (
      <div>
        <ChartApex type="pie" options={pieChartOptions} series={pieChartData} />
      </div>
    );
  }

  // Lógica de paginação
  const [paginaAtual, setPaginaAtual] = useState(1);
  const itensPorPagina = 20; // Alterado para exibir 20 itens por página
  const totalPaginas = Math.ceil(dados.length / itensPorPagina);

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
        color: '#0b0b0b',
        marginBottom: '2rem',
        letterSpacing: 1,
        textShadow: '0 2px 8px #1976d222'
      }}>
        Finalização Recebimento
      </h1>
      <div
        style={{
          display: 'flex',
          justifyContent: 'flex-start',
          alignItems: 'flex-start', // garante alinhamento ao topo da div principal
          flexWrap: 'nowrap',
          gap: '2rem',
        }}
      >
        {/* Inputs e botões à esquerda */}
        <div style={{
          flex: 1,
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          background: '#fff',
          borderRadius: '12px',
          boxShadow: '0 2px 12px #0001',
          padding: '1.5rem',
          alignItems: 'center'
        }}>
          <InputForm
            label={<span style={{ fontWeight: 'bold' }}>Empresa <span style={{ color: 'red' }}>*</span></span>}
            name="empresa"
            value={form.empresa}
            onChange={handleChange}
            maxLength={2}
            onSearch={() => setShowModalEmpresa(true)}
            flex={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}          />
          {/*{limites.empresa && (
            <p className="text-red-600 text-sm">Limite de 2 caracteres atingido!</p>
          )}*/}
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

          <InputForm
            label="Nota Fiscal"
            name="notaFiscal"
            value={notaFiscal}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setNotaFiscal(e.target.value)}
            flex={undefined}
            onSearch={undefined}
            maxLength={20} placeholder={undefined} style={undefined} estiloColunas={undefined}          />

          <InputForm
            label="Produto"
            name="produto"
            value={produto}
            onChange={(e: React.ChangeEvent<HTMLInputElement>) => setProduto(e.target.value)}
            flex={undefined}
            onSearch={undefined}
            maxLength={20} placeholder={undefined} style={undefined} estiloColunas={undefined}          />

          {/* Botões */}
          <div
            style={{
              display: 'flex',
              gap: '1rem',
              justifyContent: 'flex-start',
              transform: 'scale(0.85)',
              marginTop: '0.5rem',
              flexWrap: 'wrap',
              width: '100%',
              marginLeft: -50,
            }}
          >
            <BotaoPadrao type="submit" label="Consultar" onClick={undefined} tipo='verde' />
            <BotaoPadrao type="button" label="Exportar Excel" onClick={exportarParaExcel} />
            <BotaoPadrao type="button" label="Finalizar Recebimento" onClick={finalizarRecebimento} tipo='vermelho' />

          </div>
        </div>
        {/* Gráfico de Pizza à direita */}
        <div
          style={{
            width: '150',
            minWidth: '150',
            marginTop: 0,
            background: '#fff',
            borderRadius: '12px',
            boxShadow: '0 2px 12px #0001',
            padding: '1.5rem',
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center'
          }}
        >
          <ChartApexWrapper totalRecebidoReal={totalRecebidoReal} restanteReal={restanteReal} />
        </div>
      </div>
      {loading && (
          <div className="d-flex justify-content-center" style={{ marginTop: '1rem' }}>
            <div className="spinner-border" role="status">
              <span className="sr-only">Loading...</span>
            </div>
          </div>
      )}
      {/* Tabela de dados */}
      <div style={{
        marginTop: '2rem',
        overflowX: 'auto',
        background: '#fff',
        borderRadius: '12px',
        boxShadow: '0 2px 12px #0001',
        padding: '1.5rem'
      }}>
        <TabelaGenerica
          colunas={[
            { chave: 'codigo', titulo: 'Código' },
            { chave: 'nota_fiscal', titulo: 'Nota Fiscal' },
            { chave: 'status', titulo: 'Status' },
            { chave: 'tipo', titulo: 'Tipo' },
            { chave: 'data_insert', titulo: 'Data', render: (valor) => formatarData(valor) },
            { chave: 'produto', titulo: 'Produto' },
            { chave: 'quantidade_a_receber', titulo: 'Quantidade a Receber' },
            { chave: 'quantidade_recebida', titulo: 'Quantidade Recebida' },
            { chave: 'uz', titulo: 'Uz' },
          ]}
          dados={dados.slice((paginaAtual - 1) * itensPorPagina, paginaAtual * itensPorPagina)} // Paginação aplicada aqui
          onEditar={() => { } }
          onDeletar={() => { } }
          desativarEdicao={true}
          desativarExclusao={true}
          camposNaoEditaveis={['codigo', 'nota_fiscal']} apiEndpoint={''}        
        />

        {/* Paginação Bootstrap */}
        <nav aria-label="Page navigation example" style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
          <ul className="pagination">
            {/* "Previous" */}
            <li className={`page-item${paginaAtual === 1 ? ' disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => setPaginaAtual((prev) => Math.max(prev - 1, 1))}
              >
                Previous
              </button>
            </li>
            {/* Mostra até 5 páginas, ajustando o intervalo conforme necessário */}
            {Array.from({ length: Math.min(5, totalPaginas) }, (_, i) => {
              const startPage = Math.max(1, paginaAtual - 2); // Define o início do intervalo
              const pagina = startPage + i;
              if (pagina > totalPaginas) return null; // Não exibe páginas além do total
              return (
                <li key={pagina} className={`page-item${paginaAtual === pagina ? ' active' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => setPaginaAtual(pagina)}
                  >
                    {pagina}
                  </button>
                </li>
              );
            })}
            {/* "Next" */}
            <li className={`page-item${paginaAtual === totalPaginas ? ' disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => setPaginaAtual((prev) => Math.min(prev + 1, totalPaginas))}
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
