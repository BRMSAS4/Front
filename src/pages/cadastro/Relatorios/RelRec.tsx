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
    filial: filialSelecionada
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
        alert('Sessão expirada. Faça login novamente.');
        router.push('/');
      }
    };
    validarToken();
  }, [router]);

  // Atualiza automaticamente a cada 60s
  useEffect(() => {
    const intervalo = setInterval(() => {
      if (form.empresa && form.filial) {
        handleConsulta(false); 
      }
    }, 10000);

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
    if (mostrarAlert) {
      alert(`🔍 Consultando com os filtros:\n${JSON.stringify(filtros, null, 2)}`);
    }

    try {
      const token = localStorage.getItem('accessToken');
      const url = `http://159.65.242.223:8003/api/v1/recebimento/?empresa=${form.empresa}&filial=${form.filial}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
      });

      if (!response.ok) {
        if (mostrarAlert) alert(`Erro na consulta: ${response.status}`);
        return;
      }

      const json = await response.json();

      if (!Array.isArray(json.results)) {
        if (mostrarAlert) alert('A resposta da API não contém um array válido em "results".');
        console.error('Resposta inesperada:', json);
        return;
      }

      const dadosFormatados: Dado[] = json.results.flatMap((item: any) =>
        item.itens.map((it: any) => ({
          codigo: item.codigo,
          nota_fiscal: item.nota_fiscal,
          status: item.status,
          tipo: item.tipo,
          data_insert: item.data_insert,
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

      console.log('🔎 Resultado formatado:', dadosFormatados);
      if (mostrarAlert) alert('Consulta feita com sucesso!');
    } catch (error) {
      console.error('Erro ao consultar API:', error);
      if (mostrarAlert) alert('Erro ao consultar API. Veja o console para detalhes.');
    }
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
    }}
  >
    <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold'  }}>{/*textAlign: 'center'*/}
       Finalização Recebimento
    </h1>
    <div
      style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
        flexWrap: 'nowrap',
        gap: '2rem',
      }}
    >
      {/* Inputs e botões à esquerda */}
      <div style={{ flex: 1, display: 'flex', flexWrap: 'wrap', gap: '1rem' }}>
        <InputForm
          label="Empresa"
          name="empresa"
          value={form.empresa}
          onChange={handleChange}
          maxLength={2}
          onSearch={() => setShowModalEmpresa(true)}
          flex={undefined}
        />
        {/*{limites.empresa && (
          <p className="text-red-600 text-sm">Limite de 2 caracteres atingido!</p>
        )}*/}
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
          label="Nota Fiscal"
          name="notaFiscal"
          value={notaFiscal}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setNotaFiscal(e.target.value)
          }
          flex={undefined}
          onSearch={undefined}
          maxLength={undefined}
        />

        <InputForm
          label="Produto"
          name="produto"
          value={produto}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
            setProduto(e.target.value)
          }
          flex={undefined}
          onSearch={undefined}
          maxLength={undefined}
        />

        {/* Botões */}
        <div
          style={{
            display: 'flex',
            gap: '1rem',
            justifyContent: 'flex-start',
            transform: 'scale(0.85)',
            marginTop: '0.5rem',
            flexWrap: 'wrap',
          }}
        >
          <BotaoPadrao type="submit" label="Consultar" onClick={undefined} />
          <BotaoPadrao type="button" label="Exportar Excel" onClick={exportarParaExcel} />
          <Link href="/cadastro/consulped">
            <Button type="button" className="btn btn-danger">
              Finaliza Pedido
            </Button>
          </Link>
        </div>
      </div>

      {/* Gráfico de Pizza à direita */}
      <div style={{ width: '250px', minWidth: '250px', marginTop: '-5rem' }}>
        <PieChart
          data={pieData}
          label={({ dataEntry }) => `${dataEntry.title}: ${Math.round(dataEntry.percentage)}%`}
          labelStyle={{ fontSize: '5px', fontFamily: 'sans-serif' }}
          radius={42}
          segmentsShift={(index) => (index === 0 ? 5 : 0)}
        />
      </div>
    </div>

    {/* Tabela de dados */}
    <div style={{ marginTop: '2rem', overflowX: 'auto' }}>
      <TabelaGenerica
        colunas={[
          { chave: 'codigo', titulo: 'Código' },
          { chave: 'nota_fiscal', titulo: 'Nota Fiscal' },
          { chave: 'status', titulo: 'Status' },
          { chave: 'tipo', titulo: 'Tipo' },
          { chave: 'data_insert', titulo: 'Data' },
          { chave: 'produto', titulo: 'Produto' },
          { chave: 'quantidade_a_receber', titulo: 'Quantidade a Receber' },
          { chave: 'quantidade_recebida', titulo: 'Quantidade Recebida' },
          { chave: 'uz', titulo: 'Uz' },
        ]}
        dados={dados.length > 0 ? dados : [{ codigo: '', nota_fiscal: '', status: '', tipo: '', data_insert: '', produto: '', quantidade_a_receber: '', quantidade_recebida: '', uz: '' }]}
        onEditar={() => {}}
        onDeletar={() => {}}
        desativarEdicao={true} // Desativa o botão de edição
        desativarExclusao={true} // Mantém o botão de exclusão ativo
        camposNaoEditaveis={['codigo', 'nota_fiscal']}
      />
    </div>
  </form>
);
}
