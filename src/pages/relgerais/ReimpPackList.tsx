"use client";
import { useState, ChangeEvent, useEffect } from 'react';
import { apiClient } from '@/services/api/apiClient';
import { addNotification } from '@/components/Notificacao/notification';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import TabelaGenerica from '@/components/TabelaGenerica/TabelaGenerica';
import SelectModal from '@/components/GetApi/ModalGet';

export default function ReimpPackList() {
  const [codigoOs, setCodigo] = useState('');
  const [empresa, setEmpresa] = useState('');
  const [filial, setFilial] = useState('');
  const [armazem, setArmazem] = useState('');
  const [dados, setDados] = useState<{ codigo: string; itens: { volume: number; quantidade_total: number }[] } | null>(null);
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [showModalArmazem, setShowModalArmazem] = useState(false);
  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento

  useEffect(() => {
    const carregarEmpresaFilial = async () => {
      try {
        const empresaResponse = await apiClient.get('/empresa/');
        if (empresaResponse.data && empresaResponse.data.results.length > 0) {
          const primeiraEmpresa = empresaResponse.data.results[0];
          setEmpresa(primeiraEmpresa.codigo);
        }
      } catch (error) {
        console.error('Erro ao carregar empresa:', error);
        addNotification('danger', 'Erro', 'Erro ao carregar empresa.');
      }
    };

    carregarEmpresaFilial();
  }, []);

  useEffect(() => {
    const carregarFilial = async () => {
      if (!empresa) return;

      try {
        const filialResponse = await apiClient.get(`/filial/?empresa=${empresa}`);
        if (filialResponse.data && filialResponse.data.results.length > 0) {
          const primeiraFilial = filialResponse.data.results[0];
          setFilial(primeiraFilial.codigo);
        } else {
          setFilial('');
          addNotification('warning', 'Atenção', 'Nenhuma filial encontrada para a empresa selecionada.');
        }
      } catch (error) {
        console.error('Erro ao carregar filial:', error);
        addNotification('danger', 'Erro', 'Erro ao carregar filial.');
      }
    };

    carregarFilial();
  }, [empresa]);

  const consultarRelatorio = async () => {
    if (!codigoOs) {
      addNotification('warning', 'Atenção', 'Por favor, preencha o campo Código OS.');
      return;
    }

    setLoading(true); // Indica que o carregamento começou

    try {
      const endpoint = `/ordem-separacao/${codigoOs}/volumes/?empresa=${empresa}&filial=${filial}&armazem=${armazem}`;
      const resposta = await apiClient.get(endpoint);

      if (resposta.success) {
        setDados({
          ...resposta.data,
          itens: resposta.data.itens.map((item: any) => ({
            ...item,
            empresa: empresa, // Enviar o valor do formulário
            filial: filial,   // Enviar o valor do formulário
            codigo: codigoOs,
            metodo: 'packing_list',
          })),
        });

        addNotification('success', 'Sucesso', 'Relatório carregado com sucesso!');
      } else {
        addNotification('danger', 'Erro', 'Erro ao carregar relatório: ' + (resposta?.error || 'Erro desconhecido'));
      }
    } catch (err) {
      console.error('Erro inesperado ao carregar relatório:', err);
      addNotification('danger', 'Erro', 'Erro inesperado ao carregar relatório.');
    } finally {
      setLoading(false); // Finaliza o carregamento
    }
  };

  // Função auxiliar para atualizar o estado dos campos do formulário (empresa, filial, armazem)
  function setForm(updater: (prev: { empresa: string; filial: string; armazem: string }) => { empresa: string; filial: string; armazem: string }) {
    setEmpresa((prevEmpresa) => {
      const prev = { empresa: prevEmpresa, filial, armazem };
      const next = updater(prev);
      if (next.empresa !== prevEmpresa) setEmpresa(next.empresa);
      if (next.filial !== filial) setFilial(next.filial);
      if (next.armazem !== armazem) setArmazem(next.armazem);
      return next.empresa;
    });
  }

  return (
    <div
      style={{
        background: 'linear-gradient(90deg, #f5f7fa 0%, #c3cfe2 100%)',
        minHeight: '100vh',
        fontFamily: 'Arial, sans-serif',
        padding: '2rem',
      }}
    >
      <h1
        style={{
          fontSize: '2rem',
          fontWeight: 'bold',
          color: '#030303',
          letterSpacing: 1,
          marginBottom: '2rem',
        }}
      >
        Reimpressão PackList
      </h1>

      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          gap: '1rem',
          background: '#fff',
          borderRadius: '12px',
          boxShadow: '0 2px 12px #0001',
          padding: '1rem',
          alignItems: 'flex-start',
          justifyContent: 'space-between',
          marginBottom: '2rem',
        }}
      >
        <InputForm
          label={<><strong>Empresa</strong> <span style={{ color: 'red' }}>*</span></>}
          name="empresa"
          value={empresa}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setEmpresa(e.target.value)}
          maxLength={2}
          placeholder="Digite a empresa"
          flex="1"
          style={{ padding: '0.5rem' }}
          estiloColunas={{}}
          onSearch={() => setShowModalEmpresa(true)}
        />
        {showModalEmpresa && (
          <SelectModal
            title="Selecionar Empresa"
            url="http://209.97.151.222:8003/api/v1/empresa/"
            displayField={(item: any) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(empresaSelecionada: any) => {
              setEmpresa(empresaSelecionada.codigo);
              setFilial(''); // Limpa o campo filial ao selecionar uma nova empresa
              setShowModalEmpresa(false);
            }}
            onClose={() => setShowModalEmpresa(false)}
          />
        )}

        <InputForm
          label={<><strong>Filial</strong> <span style={{ color: 'red' }}>*</span></>}
          name="filial"
          value={filial}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setFilial(e.target.value)}
          maxLength={4}
          placeholder="Digite a filial"
          flex="1"
          style={{ padding: '0.5rem' }}
          estiloColunas={{}}
          onSearch={() => {
            if (!empresa) {
              addNotification('warning', 'Atenção', 'Selecione primeiro uma empresa!');
              return;
            }
            setShowModalFilial(true);
          }}
        />
        {showModalFilial && (
          <SelectModal
            title="Selecionar Filial"
            url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${empresa}`}
            displayField={(item: any) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(filialSelecionada: any) => {
              setFilial(filialSelecionada.codigo);
              setShowModalFilial(false);
            }}
            onClose={() => setShowModalFilial(false)}
          />
        )}
        <InputForm
          label={<><strong>Armazém</strong> <span style={{ color: 'red' }}>*</span></>}
          name="armazem"
          value={armazem}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setArmazem(e.target.value)}
          onSearch={() => setShowModalArmazem(true)} // Abre o modal para consulta
          maxLength={4}
          placeholder="Digite o armazém"
          flex="1"
          style={{ padding: '0.5rem' }}
          estiloColunas={{}}
        />
        {showModalArmazem && (
                <SelectModal
                  title="Selecionar Armazém"
                  url={`http://209.97.151.222:8003/api/v1/armazem/?empresa=${empresa}&filial=${filial}`} // URL da API para buscar armazéns
                  displayField={(item) =>
                    `${(item as { codigo: string; descricao: string }).codigo} - ${(item as { codigo: string; descricao: string }).descricao}`
                  } // Define como exibir os itens
                  onSelect={(armazem: { codigo: string; descricao: string }) => {
                    setForm((prev) => ({ ...prev, armazem: armazem.codigo })); // Atualiza o campo com o valor selecionado
                    setShowModalArmazem(false); // Fecha o modal
                  }}
                  onClose={() => setShowModalArmazem(false)} // Fecha o modal
                />
        )}
        <InputForm
          label={<><strong>Código OS</strong> <span style={{ color: 'red' }}>*</span></>}
          name="codigoOs"
          value={codigoOs}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setCodigo(e.target.value)}
          maxLength={10}
          placeholder="Digite o código da OS"
          flex="1"
          style={{ padding: '0.5rem' }}
          estiloColunas={{}}
          onSearch={undefined}
        />
        <BotaoPadrao type="button" label="Consultar" onClick={consultarRelatorio} tipo='verde' />
      </div>
      
      {dados && (
        <div>
          <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
            Reimpressão PackList - Código: {dados.codigo}
          </h2>
          {loading && (
            <div className="d-flex justify-content-center" style={{ marginTop: '1rem' }}>
              <div className="spinner-border" role="status">
                <span className="sr-only">Loading...</span>
              </div>
            </div>
          )}
          <TabelaGenerica
            colunas={[
              { chave: 'volume', titulo: 'Volume' },
              { chave: 'quantidade_total', titulo: 'Quantidade Total' },
            ]}
            dados={dados.itens}
            desativarEdicao={true}
            desativarExclusao={true}
            habilitarImpressao={true}
            apiEndpoint="" // Ajuste conforme necessário
            onEditar={() => {}}
            onDeletar={() => {}}
          />
        </div>
      )}
    </div>
  );
}