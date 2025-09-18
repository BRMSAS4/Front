'use client';
import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { apiClient } from '@/services/api/apiClient';
import { format } from 'date-fns'
import { useUserContext } from '@/contexts/UserContext';
import { refreshTokenIfNeeded } from '@/services/auth';
import { JSX } from 'react/jsx-runtime';

import SelectModal from '@/components/GetApi/ModalGet';
import * as XLSX from 'xlsx';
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
    { chave: 'pro_empresa', titulo: 'Empresa' },
    { chave: 'pro_filial', titulo: 'Filial' },
    { chave: 'pro_codigo', titulo: 'Código Produto' },
    { chave: 'pro_ativo', titulo: 'Ativo' },
    { chave: 'pro_pesob', titulo: 'Peso Bruto' },
    { chave: 'pro_pesol', titulo: 'Peso Liquído' },
    { chave: 'pro_altura', titulo: 'Altura' },
    { chave: 'pro_largura', titulo: 'Largura' },
    { chave: 'pro_comprimento', titulo: 'Comprimento' },
    { chave: 'pro_data_insert', titulo: 'Data Inclusão' },
    { chave: 'pro_data_update', titulo: 'Data Edição' },
  ];
  const { tema } = useTheme();
  const router = useRouter();
  const [limites, setLimites] = useState<{ [key: string]: boolean }>({});

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [empresa, setEmpresa] = useState<string>(empresaSelecionada);
  const [filial, setFilial] = useState<string>(filialSelecionada);
  const [dados, setDados] = useState<Dado[]>([]);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const [form, setForm] = useState({
    empresa: empresaSelecionada,
    filial: filialSelecionada
  });

  const nomesColunas: { [key: string]: string } = {
    pro_empresa:'Empresa',	
    pro_filial: 'Filial',
    pro_codigo: 'Código Produto',
    pro_ativo: 'Ativo',
    pro_pesob: 'Peso Bruto',
    pro_pesol: 'Peso Liquído',
    pro_altura: 'Altura',
    pro_largura: 'Largura',
    pro_comprimento: 'Comprimento',
    pro_data_insert: 'Data Inclusão',
    pro_data_update: 'Data Edição',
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

  const handleConsulta = async () => {
    const { empresa, filial } = form;
    alert(`🔍 Consultando com os filtros:\n${JSON.stringify(form, null, 2)}`);

    const endpoint = `/produto/?empresa=${empresa}&filial=${filial}`;
    const resultado = await apiClient.get(endpoint);

    if (!resultado.success) {
      alert(`❌ Erro na consulta: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
      return;
    }

    const json: Dado[] = resultado.data.results;

    if (!Array.isArray(json)) {
      alert('A resposta da API não é um array.');
      console.error('Resposta inesperada da API:', json);
      return;
    }

    setDados(json);
    console.log('🔎 Resultado da API:', json);
    alert('Consulta feita com sucesso!');
  };

  const formatarData = (data: string): string => {
    const parsedDate = new Date(data);
    if (isNaN(parsedDate.getTime())) return data;
    return format(parsedDate, 'dd/MM/yyyy HH:mm');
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
    XLSX.writeFile(workbook, `relatorio_${empresa}_${filial}.xlsx`);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleConsulta();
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
      }}
    >
      <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
            Relatório Produto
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
       
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', transform: 'scale(0.70)' }}>
          <BotaoPadrao type="submit" label="Consultar" onClick={undefined} />
          <BotaoPadrao type="button" label="Exportar Excel" onClick={exportarParaExcel} />
      </div>
      
      </div>

        <div style={{ marginTop: '2rem', overflowX: 'auto' }}>
          <TabelaGenerica
            colunas={colunasTabela}
            dados={dados.length > 0 ? dados : [Object.fromEntries(colunasTabela.map(col => [col.chave, '']))]}
            onEditar={() => {}}
            onDeletar={() => {}}
            camposNaoEditaveis={['pro_empresa', 'pro_filial', 'pro_codigo']}
          />
        </div>
    </form>
  );
}
