import { useState } from 'react';
import FormCad from '@/components/Form/FormCad';
import { useUserContext } from '@/contexts/UserContext';
import TabelaGenerica, { Coluna } from '@/components/TabelaGenerica/TabelaGenerica';
import * as XLSX from 'xlsx';
import { apiClient } from '@/services/api/apiClient';
import { format } from 'date-fns';
import SelectModal from '@/components/GetApi/ModalGet';

export default function RelOs() {
  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [codigoOS, setCodigoOS] = useState('');
  const [dados, setDados] = useState([]);
  const [form, setForm] = useState({
    empresa: empresaSelecionada || '',
    filial: filialSelecionada || '',
    armazem: '',
    data_inicial: '',
    data_final: '',
  });
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const resultado = await apiClient.get(
        `/ordem-separacao/${codigoOS}/volumes/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}`//&data_inicial=${form.data_inicial}&data_final=${form.data_final}
      );

      if (!resultado.success) {
        alert(`❌ Erro ao consultar API: ${resultado.error}`);
        return;
      }

      // Processa os dados para a tabela
      const itens = resultado.data?.itens || [];
      const dadosTabela = itens.flatMap((item: { produtos: any[]; volume: any; quantidade_total: any; data_inicial: string; data_final: string }) =>
        item.produtos.map((produto: { produto: any; descricao: any; quantidade: any }) => ({
          volume: item.volume,
          quantidade_total: item.quantidade_total,
          produto: produto.produto,
          descricao: produto.descricao,
          quantidade: produto.quantidade,
          data_inicial: format(new Date(item.data_inicial), 'dd/MM/yyyy HH:mm:ss'),
          data_final: format(new Date(item.data_final), 'dd/MM/yyyy HH:mm:ss'),
        }))
      );

      setDados(dadosTabela);
    } catch (error) {
      console.error('Erro ao consultar API:', error);
      alert('Erro ao consultar API. Veja o console para detalhes.');
    }
  };

  const fields = [
    {
      name: 'empresa',
      label: 'Empresa',
      value: form.empresa,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
      onSearch: () => setShowModalEmpresa(true),
      maxLength: 2,
    },
    {
      name: 'filial',
      label: 'Filial',
      value: form.filial,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
      onSearch: () => {
        if (!form.empresa) {
          alert('Selecione primeiro uma empresa!');
          return;
        }
        setShowModalFilial(true);
      },
      maxLength: 4,
    },
    {
      name: 'codigoOS',
      label: 'Código OS',
      value: codigoOS,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) => setCodigoOS(e.target.value),
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'armazem',
      label: 'Armazém',
      value: form.armazem,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'data_inicial',
      label: 'Data Inicial',
      value: form.data_inicial,
      onChange: handleChange,
      type: 'date',
      autoComplete: 'off',
    },
    {
      name: 'data_final',
      label: 'Data Final',
      value: form.data_final,
      onChange: handleChange,
      type: 'date',
      autoComplete: 'off',
    },
  ];

  const colunasTabela: Coluna[] = [
    { chave: 'volume', titulo: 'Volume' },
    { chave: 'quantidade_total', titulo: 'Qtd Total Volume' },
    { chave: 'produto', titulo: 'Produto' },
    { chave: 'descricao', titulo: 'Descrição' },
    { chave: 'quantidade', titulo: 'Qtd Produto' },
    { chave: 'data_inicial', titulo: 'Data Inicial' },
    { chave: 'data_final', titulo: 'Data Final' },
  ];

  const exportarParaExcel = () => {
    if (dados.length === 0) {
      alert('Nenhum dado disponível para exportar.');
      return;
    }

    const planilha = XLSX.utils.json_to_sheet(dados);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, planilha, 'Relatório');
    XLSX.writeFile(workbook, `relatorio_volumes.xlsx`);
  };

  return (
    <FormCad
      fields={fields}
      onSubmit={handleSubmit}
      caminho="relatorio > relatório de Conferência de OS"
    >
      {/* SelectModal para Empresa */}
      {showModalEmpresa && (
        <SelectModal
          title="Selecionar Empresa"
          url="http://159.65.242.223:8003/api/v1/empresa/"
          displayField={(item: { codigo: string; nome_fantasia: string }) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(empresa: { codigo: string }) => {
            setForm({ ...form, empresa: empresa.codigo, filial: '' });
            setShowModalEmpresa(false);
          }}
          onClose={() => setShowModalEmpresa(false)}
        />
      )}

      {/* SelectModal para Filial */}
      {showModalFilial && (
        <SelectModal
          title="Selecionar Filial"
          url={`http://159.65.242.223:8003/api/v1/filial/?empresa=${form.empresa}`}
          displayField={(item: { codigo: string; nome_fantasia: string }) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(filial: { codigo: string }) => {
            setForm({ ...form, filial: filial.codigo });
            setShowModalFilial(false);
          }}
          onClose={() => setShowModalFilial(false)}
        />
      )}

      <div style={{ marginTop: '2rem', overflowX: 'auto' }}>
        <TabelaGenerica
          colunas={colunasTabela}
          dados={dados.length > 0 ? dados : [Object.fromEntries(colunasTabela.map(col => [col.chave, '']))]}
          onEditar={() => {}}
          onDeletar={() => {}}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem' }}>
          <button
            onClick={(e) => {
              e.preventDefault();
              handleSubmit(e as unknown as React.FormEvent<HTMLFormElement>);
            }}
            style={{ padding: '0.5rem 1rem', backgroundColor: '#007bff', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Consultar
          </button>
          <button onClick={exportarParaExcel} style={{ padding: '0.5rem 1rem', backgroundColor: '#28a745', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}>
            Exportar para Excel
          </button>
        </div>
      </div>
    </FormCad>
  );
}