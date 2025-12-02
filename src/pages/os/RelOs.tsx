import { useState } from 'react';
import FormCad from '@/components/Form/FormCad';
import { useUserContext } from '@/contexts/UserContext';
import TabelaGenerica, { Coluna } from '@/components/TabelaGenerica/TabelaGenerica';
import * as XLSX from 'xlsx';
import { apiClient } from '@/services/api/apiClient';
import { format } from 'date-fns';
import SelectModal from '@/components/GetApi/ModalGet';
import { addNotification } from '@/components/Notificacao/notification';
import BotaoPadrao from '@/components/Button/BotaoPadrao';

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
    conferente: '', // Adicionado para evitar erro de propriedade inexistente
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
          data_inicial: format(new Date(item.data_inicial), 'dd/MM/yyyy HH:mm:ss'),
          data_final: format(new Date(item.data_final), 'dd/MM/yyyy HH:mm:ss'),
          produto_codigo: produto.produto,
          produto_descricao: produto.descricao,
          quantidade: produto.quantidade,
          nome: resultado.data?.conferente?.nome || '', // Adiciona o nome do conferente
          email: resultado.data?.conferente?.email || '', // Adiciona o e-mail do conferente
        }))
      );

      setDados(dadosTabela);

      // Adiciona o nome e e-mail do conferente ao formulário
      if (resultado.data?.conferente?.nome) {
        setForm((prev) => ({
          ...prev,
          conferente: resultado.data.conferente.nome,
          conferente_email: resultado.data.conferente.email,
        }));
      }
    } catch (error) {
      console.error('Erro ao consultar API:', error);
      addNotification('danger', 'Erro ao consultar API', 'Veja o console para detalhes.');
    }
  };

  const handleimprimir = async () => {
    const { empresa, filial, codigo, armazem } = form;

    // Validações para campos obrigatórios
    if (!empresa || !filial || !codigo || !armazem) {
      addNotification('danger', 'Erro', 'Preencha todos os campos obrigatórios antes de imprimir.');
      return;
    }

    const payload = {
      empresa,
      filial,
      os: codigo,
      volume: "1", // Volume fixo como "1", pode ser ajustado conforme necessário
    };

    try {
      const resultado = await apiClient.post('/setup-printer/printing/packing_list/', payload);

      if (resultado.success) {
        addNotification('success', 'Sucesso', 'Impressão enviada com sucesso!');
      } else {
        addNotification('danger', 'Erro', `Erro ao enviar impressão: ${resultado.error}`);
      }
    } catch (error) {
      console.error('Erro ao enviar impressão:', error);
      addNotification('danger', 'Erro', 'Erro inesperado ao enviar impressão.');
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
    { chave: 'nome', titulo: 'Nome do Conferente' }, // Adicionado campo "Nome"
    { chave: 'email', titulo: 'E-mail do Conferente' }, // Adicionado campo "E-mail"
  ];

  const exportarParaExcel = () => {
    if (dados.length === 0) {
      addNotification('warning', 'Atenção', 'Nenhum dado disponível para exportar.');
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
        <BotaoPadrao
            label="Imp Etiq Volume"
            type="submit"
            onClick={handleimprimir}
            tipo="verde"
            style={{ width: '1rem', gap: '1rem' }}
        />

        <div style={{ marginBottom: '1rem' }}></div> {/* Espaço adicionado */}

        <TabelaGenerica
          colunas={[
            ...colunasTabela,
            { chave: 'diferenca', titulo: 'Diferença' } // Adiciona a coluna de diferença
          ]}
          dados={
            dados.length > 0
              ? dados.map((item) => ({
                  ...item,
                  diferenca: item.quantidade_total - item.quantidade, // Calcula a diferença
                }))
              : [Object.fromEntries(colunasTabela.map((col) => [col.chave, '']))]
          }
          onEditar={() => {}}
          onDeletar={() => {}}
          desativarEdicao={true}
          desativarExclusao={true}
          apiEndpoint={''}
        />

        {/* Linha final com totais */}
        {dados.length > 0 && (
          <div style={{ marginTop: '1rem', fontWeight: 'bold', textAlign: 'right' }}>
            <span>OS Quantidade: {dados.reduce((sum, item) => sum + item.quantidade, 0)}</span>
            <br />
            <span>Quantidade Bipada: {dados.reduce((sum, item) => sum + item.quantidade_total, 0)}</span>
            <br />
            <span>Total Diferença: {dados.reduce((sum, item) => sum + (item.quantidade_total - item.quantidade), 0)}</span>
          </div>
        )}

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '1rem' }}>
          <BotaoPadrao
            label="Consultar"
            onClick={(e: unknown) => {
              e.preventDefault();
              handleSubmit(e as unknown as React.FormEvent<HTMLFormElement>);
            }}
            tipo="verde"
          />
          <BotaoPadrao
            label="Exportar para Excel"
            onClick={exportarParaExcel}
          />
        </div>
      </div>
    </FormCad>
  );
}