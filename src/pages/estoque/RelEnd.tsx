'use client';
import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import { refreshTokenIfNeeded } from '@/services/auth';
import { JSX } from 'react/jsx-runtime';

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


export default function RelEnd(): JSX.Element {
  const router = useRouter();

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  //const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});
  const [limites, setLimites] = useState<{ [key: string]: boolean }>({});

  const [dados, setDados] = useState<Dado[]>([]);
  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [form, setForm] = useState({
    empresa: empresaSelecionada,
    filial: filialSelecionada
  });
  const [tiposSelecionados, setTiposSelecionados] = useState<string[]>([]);
  const tiposOpcoes = [
    { label: 'UZ com Endereço', value: 'uz_com_endereco' },
    { label: 'Picking', value: 'picking' },
    { label: 'UZ sem Endereço', value: 'uz_sem_endereco' },
    { label: 'Pallet Separação', value: 'pallet_separacao' },
  ];

  const nomesColunas: { [key: string]: string } = {
    produto_codigo: 'Código do Produto',
    produto_descricao: 'Descrição do Produto',
    armazem_codigo: 'Código Armazém',
    armazem_descricao: 'Descrição Armazém',
    origem_tipo: 'Tipo do Armazém',
    origem_codigo: 'ID Armazém',
    origem_descricao: 'Descrição Tipo',
    endereco: 'Endereço',
    origem_bloqueio: 'Bloqueio Estoque',
    quantidade: 'Quantidade',
  };

  const colunasFixas = [
    'produto_codigo',
    'produto_descricao',
    'armazem_codigo',
    'armazem_descricao',
    'origem_tipo',
    'origem_codigo',
    'origem_descricao',
    'endereco',
    'origem_bloqueio',
    'quantidade',
  ];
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

  const handleTipoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { value, checked } = e.target;
    setTiposSelecionados(prev =>
      checked ? [...prev, value] : prev.filter(tipo => tipo !== value)
    );
  };

  // Paginação
  const [paginaAtual, setPaginaAtual] = useState(1);
  const itensPorPagina = 20;

  const handleConsulta = async () => {
    const { empresa, filial } = form;
    if (!empresa || !filial ) {
      alert('Preencha todos os campos antes de consultar.');
      return;
    }
    if (tiposSelecionados.length === 0) {
      alert('Selecione pelo menos um tipo!');
      return;
    }
    const tiposParam = tiposSelecionados.join(',');
    const endpoint = `/relatorio_estoque/saldo_estoque/?empresa=${empresa}&filial=${filial}&tipos=${tiposParam}`;
    console.log(empresa, filial, endpoint)
    const resultado = await apiClient.get(endpoint);

    if (!resultado.success) {
      alert(`❌ Erro na consulta: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
      return;
    }

    const json: Dado[] = resultado.data;

    if (!Array.isArray(json)) {
      alert('A resposta da API não é um array.');
      console.error('Resposta inesperada da API:', json);
      return;
    }
    setDados(json);
    setPaginaAtual(1); // volta para primeira página ao consultar
    console.log('🔎 Resultado da API:', json);
    //alert('Consulta feita com sucesso!');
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

  // Dados paginados
  const totalPaginas = Math.ceil(dados.length / itensPorPagina);
  const dadosPaginados = dados.slice((paginaAtual - 1) * itensPorPagina, paginaAtual * itensPorPagina);

  //const colunas = dados.length > 0 ? Object.keys(dados[0]) : [];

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
        color: '#070707',
        marginBottom: '2rem',
        letterSpacing: 1,
        textShadow: '0 2px 8px #1976d222'
      }}>
        Relatório Saldo em Estoque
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
            label="Empresa"
            name="empresa"
            value={form.empresa}
            onChange={handleChange}
            maxLength={2}
            onSearch={() => setShowModalEmpresa(true)}
            flex={undefined}
          />
          {limites.empresa && (
            <p className="text-red-600 text-sm">Limite de 2 caracteres atingido!</p>
          )}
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
        </div>
        {/* Tipos de função abaixo da empresa e filial */}
        <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap', marginTop: '1rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            <input
              type="checkbox"
              checked={tiposSelecionados.length === tiposOpcoes.length}
              onChange={e => {
                if (e.target.checked) {
                  setTiposSelecionados(tiposOpcoes.map(tipo => tipo.value));
                } else {
                  setTiposSelecionados([]);
                }
              }}
            />
            Todos os tipos
          </label>
          {tiposOpcoes.map(tipo => (
            <label key={tipo.value} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
              <input
                type="checkbox"
                value={tipo.value}
                checked={tiposSelecionados.includes(tipo.value)}
                onChange={handleTipoChange}
              />
              {tipo.label}
            </label>
          ))}
        </div>
        {/* Botões abaixo da fileira de funções */}
        <div style={{
          display: 'flex',
          gap: '1rem',
         // marginLeft: 'auto',
        }}>
          <BotaoPadrao type="submit" label="Consultar" onClick={undefined} tipo='verde' />
          <BotaoPadrao type="button" label="Exportar Excel" onClick={exportarParaExcel} />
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
        <TabelaGenerica
          colunas={colunasTabela}
          dados={dadosPaginados}
          onEditar={() => {}}
          onDeletar={() => {}}
        />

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
  );
}
