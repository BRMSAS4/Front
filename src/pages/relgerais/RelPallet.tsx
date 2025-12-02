import { useState, useEffect } from 'react';
import { apiClient } from '@/services/api/apiClient';
import TabelaGenerica, { Coluna } from '@/components/TabelaGenerica/TabelaGenerica';
import { addNotification } from '@/components/Notificacao/notification';
import InputForm from '@/components/Form/InputForm';
import SelectModal from '@/components/GetApi/ModalGet';
import { MdOutlineTornado } from 'react-icons/md';

export default function RelPallet() {
  const [dados, setDados] = useState([]);
  const [empresa, setEmpresa] = useState('');
  const [filial, setFilial] = useState('');
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const colunasTabela: Coluna[] = [
    { chave: 'empresa', titulo: 'Empresa' },
    { chave: 'filial', titulo: 'Filial' },
    { chave: 'numero', titulo: 'Número' },
    { chave: 'ativo', titulo: 'Ativo' },
  ];

  useEffect(() => {
    const fetchDados = async () => {
      try {
        const response = await apiClient.get(`http://209.97.151.222:8003/api/v1/pallet-separacao/?empresa=${empresa}&filial=${filial}`);
        if (response.data && response.data.results) {
          setDados(response.data.results.map((item: any) => ({
            ...item,
            ativo: item.ativo ? 'Sim' : 'Não',
            metodo: 'pallet',
          })));
        } else {
          addNotification('warning', 'Nenhum dado encontrado', 'Verifique os filtros aplicados.');
        }
      } catch (error) {
        console.error('Erro ao buscar dados:', error);
        addNotification('danger', 'Erro ao buscar dados', 'Verifique o console para mais detalhes.');
      }
    };

    fetchDados();
  }, [empresa, filial]);

  return (
    <div style={{ padding: '2rem' }}>
      <h1>Relatório de Pallets</h1>
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
        <InputForm
                  label="Empresa"
                  name="empresa"
                  value={empresa}
                  onChange={() => { } }
                  maxLength={2}
                  onSearch={() => setShowModalEmpresa(true)} placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined}        />
        {showModalEmpresa && (
          <SelectModal
            title="Selecionar Empresa"
            url="http://209.97.151.222:8003/api/v1/empresa/"
            displayField={(item: any) => `${item.codigo} - ${item.nome}`}
            onSelect={(item) => {
              setEmpresa(item.codigo);
              setShowModalEmpresa(false);
            }}
            onClose={() => setShowModalEmpresa(false)}
          />
        )}

        <InputForm
                  label="Filial"
                  name="filial"
                  value={filial}
                  onChange={() => { } }
                  maxLength={4}
                  onSearch={() => setShowModalFilial(true)} placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined}        />
        {showModalFilial && (
          <SelectModal
            title="Selecionar Filial"
            url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${empresa}`}
            displayField={(item: any) => `${item.codigo} - ${item.nome}`}
            onSelect={(item) => {
              setFilial(item.codigo);
              setShowModalFilial(false);
            }}
            onClose={() => setShowModalFilial(false)}
          />
        )}
      </div>
      <TabelaGenerica
        colunas={colunasTabela}
        dados={dados}
        desativarEdicao={true}
        desativarExclusao={true}
        apiEndpoint="/pallet-separacao/"
        habilitarImpressao={true}
        onEditar={() => {}}
        onDeletar={() => {}}
      />
    </div>
  );
}