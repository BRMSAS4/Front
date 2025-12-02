'use client';
import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import { refreshTokenIfNeeded } from '@/services/auth';

import * as XLSX from 'xlsx';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import SelectModal from '@/components/GetApi/ModalGet';
import TabelaGenerica, { Coluna } from '@/components/TabelaGenerica/TabelaGenerica';
import addNotification from '@/components/Notificacao/notification';
import Head from 'next/head';  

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

export default function RelUz() {
  const router = useRouter();

  const { empresaSelecionada, filialSelecionada } = useUserContext();
  
  const [form, setForm] = useState({
    empresa: empresaSelecionada,
    filial: filialSelecionada,
    uz: ''
  });

  const [dados, setDados] = useState<Dado[]>([]);
  const [limites, setLimites] = useState<{ [key: string]: boolean }>({});
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento

  const nomesColunas: { [key: string]: string } = {
    numero: 'Número',
    produto_codigo: 'Código do Produto',
    produto_descricao: 'Descrição do Produto',
    quantidade: 'Quantidade',
  };

  const colunasFixas = ['numero','produto_codigo', 'produto_descricao', 'quantidade'];
  const colunasTabela: Coluna[] = colunasFixas.map((chave) => ({ chave, titulo: nomesColunas[chave] || chave }));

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
    const { name, value, maxLength } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: value,
    }));

    setLimites(prev => ({
      ...prev,
      [name]: maxLength !== -1 && value.length > maxLength,
    }));
  };

  const handleConsulta = async () => {
    const { empresa, filial, uz } = form;

    if (!empresa || !filial || !uz) {
      addNotification('warning', 'Atenção', 'Preencha todos os campos antes de consultar.');
      return;
    }

    setLoading(true); // Indica que o carregamento começou

    try {
      const endpoint = `/uz/saldo/?empresa=${empresa}&filial=${filial}&uz=${uz}`;
      const resultado = await apiClient.get(endpoint);

      if (!resultado.success) {
        addNotification('danger', 'Erro na consulta', `Detalhe do erro: ${resultado.detail}`);
        console.error('Detalhe do erro:', resultado.detail);
        return;
      }

      const json = resultado.data;

      if (!json || !Array.isArray(json)) {
        addNotification('danger', 'Erro', 'A resposta da API não contém um array esperado.');
        console.error('Resposta inesperada da API:', json);
        return;
      }

      // Processar o novo formato do retorno
      const dadosProcessados = json.flatMap((item: any) =>
        item.saldo.map((saldoItem: any) => ({
          numero: item.numero,
          produto_codigo: saldoItem.produto_codigo,
          produto_descricao: saldoItem.produto_descricao,
          quantidade: saldoItem.quantidade,
          data_insert: item.data_insert,
          metodo: 'uz',
          empresa: form.empresa,
          filial: form.filial,
          codigo: item.numero,
        }))
      );

      setDados(dadosProcessados);
    } catch (error) {
      console.error('Erro ao consultar API:', error);
      addNotification('danger', 'Erro', 'Erro ao consultar os dados. Tente novamente.');
    } finally {
      setLoading(false); // Finaliza o carregamento
    }
  };

  const exportarParaExcel = () => {
    if (dados.length === 0) {
      addNotification('warning', 'Atenção', 'Nenhum dado disponível para exportar.');
      return;
    }

    const dadosRenomeados = dados.map(item => {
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
    XLSX.writeFile(workbook, `relatorio_${form.empresa}_${form.filial}_${form.uz}.xlsx`);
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

  return (
    <>
      <Head>
        <title>Relatório de Uz</title>
      </Head>
      <form
        onSubmit={handleSubmit}
        style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          width: '100%',
          background: 'linear-gradient(90deg, #f5f7fa 0%, #c3cfe2 100%)',
          minHeight: '100vh',
          fontFamily: 'Arial, sans-serif',
          padding: '2rem',
          color: '#1a1a1a'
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
          Relatório UZ
        </h1>
        <div style={{
          display: 'flex',
          flexDirection: 'column',
          gap: '1rem',
          background: '#fff',
          borderRadius: '12px',
          boxShadow: '0 2px 12px #0001',
          padding: '1.5rem',
          alignItems: 'flex-start'
        }}>
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', alignItems: 'center' }}>
            <InputForm
              label={<span><b>Empresa *</b></span>}
              name="empresa"
              value={form.empresa}
              onChange={handleChange}
              maxLength={2}
              onSearch={() => setShowModalEmpresa(true)}
              placeholder="Selecione a empresa"
              style={{ fontSize: "0.8rem", padding: "4px", width: "150px" }} flex={undefined} estiloColunas={undefined}          />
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
              label={<span><b>Filial *</b></span>}
              name="filial"
              value={form.filial}
              onChange={handleChange}
              maxLength={4}
              onSearch={() => {
                if (!form.empresa) {
                  addNotification('warning', 'Atenção', 'Selecione primeiro uma empresa!');
                  return;
                }
                setShowModalFilial(true);
              } }
              placeholder="Selecione a filial"
              style={{ fontSize: "0.8rem", padding: "4px", width: "150px" }} flex={undefined} estiloColunas={undefined}          />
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
              label={<span><b>UZ *</b></span>}
              name="uz"
              value={form.uz}
              onChange={handleChange}
              maxLength={32}
              placeholder="Digite o código da UZ"
              style={{ fontSize: "0.8rem", padding: "4px", width: "150px" }} flex={undefined} estiloColunas={undefined} onSearch={undefined}          />
            {limites.uz && (
              <p className="text-red-600 text-sm">Limite de 32 caracteres atingido!</p>
            )}
          </div>
          {/* Botões abaixo dos campos */}
          <div style={{
            display: 'flex',
            gap: '1rem',
          }}>
            <BotaoPadrao type="submit" label="Consultar" onClick={undefined} tipo='verde'/>
            <BotaoPadrao type="button" label="Exportar Excel" onClick={exportarParaExcel}  />
          </div>
        </div>
        <div style={{
          marginTop: '2rem',
          overflowX: 'auto',
          background: '#fff',
          borderRadius: '12px',
          boxShadow: '0 2px 12px #0001',
          padding: '1.5rem'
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
            dados={dadosPaginados}
            habilitarImpressao={true}
            onEditar={() => { } }
            onDeletar={() => { } } apiEndpoint={''}
            desativarEdicao={true}
            desativarExclusao={true} /> {/*true [e F*/}       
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
                {Array.from({ length: totalPaginas }, (_, i) => (
                  <li key={i + 1} className={`page-item${paginaAtual === i + 1 ? ' active' : ''}`}>
                    <button
                      className="page-link"
                      type="button"
                      onClick={() => setPaginaAtual(i + 1)}
                    >
                      {i + 1}
                    </button>
                  </li>
                ))}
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
    </>
  );
}

