import { useState } from 'react';
import FormCad from '@/components/Form/FormCad';
import { useUserContext } from '@/contexts/UserContext';
import TabelaGenerica, { Coluna } from '@/components/TabelaGenerica/TabelaGenerica';
import * as XLSX from 'xlsx';
import { apiClient } from '@/services/api/apiClient';
import { format } from 'date-fns';
import SelectModal from '@/components/GetApi/ModalGet';
import { addNotification } from '@/components/Notificacao/notification';

export default function RelOs() {
  const { empresaSelecionada, filialSelecionada } = useUserContext();
  //const [codigo, setcodigo] = useState('');
  const [dados, setDados] = useState([]);
  const [form, setForm] = useState({
    empresa: empresaSelecionada || '',
    filial: filialSelecionada || '',
    armazem: '',
    codigo: '',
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

    // Validações para campos obrigatórios
    if (!form.empresa) {
      addNotification('danger', 'Atenção', 'O campo Empresa é obrigatório.');
      return;
    }
    if (!form.filial) {
      addNotification('danger', 'Atenção', 'O campo Filial é obrigatório.');
      return;
    }
    if (!form.codigo) {
      addNotification('danger', 'Atenção', 'O campo Código OS é obrigatório.');
      return;
    }
    if (!form.armazem) {
      addNotification('danger', 'Atenção', 'O campo Armazém é obrigatório.');
      return;
    }

    console.log('Formulário enviado com:', { empresa: form.empresa, filial: form.filial, codigo: form.codigo });

    try {
      const resultado = await apiClient.get(
        `/ordem-separacao/${form.codigo}/volumes/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}`
      );

      if (!resultado.success) {
        addNotification('danger', 'Erro ao consultar API', `❌ Erro ao consultar API: ${resultado.error}`);
        return;
      }

      // Processa os dados para a tabela
      const itens = resultado.data?.itens || [];
      const dadosTabela = itens.flatMap((item: any) =>
        item.produtos.map((produto: any) => ({
          volume: item.volume,
          quantidade_total: item.quantidade_total,
          data_inicial: format(new Date(item.data_inicial), 'dd/MM/yyyy'),
          data_final: format(new Date(item.data_final), 'dd/MM/yyyy'),//'dd/MM/yyyy HH:mm:ss'
          produto_codigo: produto.produto,
          produto_descricao: produto.descricao,
          quantidade: produto.quantidade,
        }))
      );

      setDados(dadosTabela);
    } catch (error) {
      console.error('Erro ao consultar API:', error);
      addNotification('danger', 'Erro ao consultar API', 'Veja o console para detalhes.');
    }
  };

  const fields = [
    {
      name: 'empresa',
      label: (
        <>
          <strong>Empresa</strong> <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.empresa,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
      onSearch: () => setShowModalEmpresa(true),
      maxLength: 2,
    },
    {
      name: 'filial',
      label: (
        <>
          <strong>Filial</strong> <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.filial,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
      onSearch: () => {
        if (!form.empresa) {
          addNotification('warning', 'Atenção', 'Selecione primeiro uma empresa!');
          return;
        }
        setShowModalFilial(true);
      },
      maxLength: 4,
    },
    {
      name: 'codigo',
      label: (
        <>
          <strong>Código OS</strong> <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.codigo,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'armazem',
      label: (
        <>
          <strong>Armazém</strong> <span style={{ color: 'red' }}>*</span>
        </>
      ),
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
    { chave: 'quantidade_total', titulo: 'Quantidade Total' },
    { chave: 'data_inicial', titulo: 'Data Inicial' },
    { chave: 'data_final', titulo: 'Data Final' },
    { chave: 'produto_codigo', titulo: 'Código do Produto' },
    { chave: 'produto_descricao', titulo: 'Descrição do Produto' },
    { chave: 'quantidade', titulo: 'Quantidade' },
  ];

  const exportarParaExcel = () => {
    if (dados.length === 0) {
      addNotification('Nenhum dado disponível para exportar.', 'error');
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
      tipoUso="relatorio"
      titulo="Relatório de Conferência de OS-Volumes"
    >
      {/* SelectModal para Empresa */}
      {showModalEmpresa && (
        <SelectModal
          title="Selecionar Empresa"
          url="http://209.97.151.222:8003/api/v1/empresa/"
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
          url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${form.empresa}`}
          displayField={(item: { codigo: string; nome_fantasia: string }) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(filial: { codigo: string }) => {
            setForm({ ...form, filial: filial.codigo });
            setShowModalFilial(false);
          }}
          onClose={() => setShowModalFilial(false)}
        />
      )}

      <div style={{ marginTop: '2rem', overflowX: 'auto', width: '100%' }}>
        <TabelaGenerica
          colunas={colunasTabela}
          dados={dados.length > 0 ? dados : [Object.fromEntries(colunasTabela.map(col => [col.chave, '']))]}
          onEditar={() => {}}
          onDeletar={() => {}}
          desativarEdicao={true}
          desativarExclusao={true}
          apiEndpoint={''}
        />
        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem' }}>
          <button
            onClick={(e) => {
              e.preventDefault();
              handleSubmit(e as unknown as React.FormEvent<HTMLFormElement>);
            }}
            style={{ padding: '0.5rem 1rem', backgroundColor: '#007bff', color: '#fff5f5', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Consultar
          </button>
          <button
            onClick={exportarParaExcel}
            style={{ padding: '0.5rem 1rem', backgroundColor: '#28a745', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
          >
            Exportar para Excel
          </button>
        </div>
      </div>
    </FormCad>
  );
}