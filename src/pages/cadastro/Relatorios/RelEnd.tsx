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
      console.log(empresa)
    setDados(json);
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
      }}
    >
      <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>{/*}textAlign: 'center'*/}
        Relatório Saldo em Estoque
      </h1>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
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
          url={`http://159.65.242.223:8003/api/v1/filial/?empresa=${form.empresa}`}
          displayField={(item: Filial) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(filial: Filial) => {
            setForm({ ...form, filial: filial.codigo });
            setShowModalFilial(false);
          }}
          onClose={() => setShowModalFilial(false)}
        />
      )}
      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center', flexWrap: 'wrap' }}>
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
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', transform: 'scale(0.70)' }}>
              <BotaoPadrao type="submit" label="Consultar" onClick={undefined} />
              <BotaoPadrao type="button" label="Exportar Excel" onClick={exportarParaExcel} />
          </div>
          
      </div>

      <div style={{ marginTop: '2rem', overflowX: 'auto' }}>
        <TabelaGenerica
          colunas={colunasTabela}
          dados={dados}
          onEditar={() => {}}
          onDeletar={() => {}}
        />
      </div>
    </form>
  );
}
