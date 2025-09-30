'use client';
import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import { refreshTokenIfNeeded } from '@/services/auth';
import * as XLSX from 'xlsx';

import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import SelectModal from '@/components/GetApi/ModalGet';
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

export default function RelUz() {
  const { tema } = useTheme();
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

  const nomesColunas: { [key: string]: string } = {
    produto_codigo: 'Código do Produto',
    produto_descricao: 'Descrição do Produto',
    quantidade: 'Quantidade',
  };

  const colunasFixas = ['produto_codigo', 'produto_descricao', 'quantidade'];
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
      alert('Preencha todos os campos antes de consultar.');
      return;
    }
    console.log('Consultando com:', { empresa, filial, uz });
    const endpoint = `/uz/saldo/?empresa=${empresa}&filial=${filial}&uz=${uz}`;
    const resultado = await apiClient.get(endpoint);

    if (!resultado.success) {
      alert(`❌ Erro na consulta: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
      return;
    }

    const json = resultado.data;

    if (!Array.isArray(json.saldo)) {
      alert('A resposta da API não contém um array "saldo".');
      console.error('Resposta inesperada da API:', json);
      return;
    }

    setDados(json.saldo);
    alert('✅ Consulta realizada com sucesso!');
  };

  const exportarParaExcel = () => {
    if (dados.length === 0) {
      alert('Nenhum dado disponível para exportar.');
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
        color: '#1976d2',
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

          <InputForm
            label="UZ"
            name="uz"
            value={form.uz}
            onChange={handleChange}
            maxLength={32}
            onSearch={undefined}
            flex={undefined}
          />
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
