'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { refreshTokenIfNeeded } from '@/services/auth';
import { apiClient } from '@/services/api/apiClient';
import { apiGet } from '@/services/api/apiGet';
import { useUserContext } from '@/contexts/UserContext';
import { addNotification } from '@/components/Notificacao/notification';

import SelectModal from '@/components/GetApi/ModalGet';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import FormCad from '@/components/Form/FormCad';
import TabelaGenerica, { Coluna } from '@/components/TabelaGenerica/TabelaGenerica';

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

interface BloqueioForm {
  empresa: string;
  filial: string;
  codigo: string;
  descricao: string;
  ativo: boolean;
}

export default function CadastroBloqueioProduto() {
  const router = useRouter();
  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [form, setForm] = useState<BloqueioForm>({
    empresa: '',
    filial: '',
    codigo: '',
    descricao: '',
    ativo: true // permanece sempre true
  });

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [filiais, setFiliais] = useState<Filial[]>([]);
  const [dadosRelatorio, setDadosRelatorio] = useState<Record<string, any>[]>([]);
  const [filtros, setFiltros] = useState({ empresa: '', filial: '' });

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});

  const [paginaAtual, setPaginaAtual] = useState(1); // Estado para a página atual
  const itensPorPagina = 20; // Máximo de 20 itens por página

  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento

  const colunasRelatorio: Coluna[] = [
    { chave: 'empresa_codigo', titulo: 'Empresa' },
    { chave: 'filial_codigo', titulo: 'Filial' },
    { chave: 'codigo', titulo: 'Código' },
    { chave: 'descricao', titulo: 'Descrição' },
    { chave: 'ativo', titulo: 'Ativo' },
  ];

  useEffect(() => {
    setForm(prev => ({
      ...prev,
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    }));
  }, [empresaSelecionada, filialSelecionada]);


  useEffect(() => {
    const validarToken = async () => {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        alert("Sessão expirada. Faça login novamente.");
        router.push('/');
      }

      const empresasResult = await apiGet<{ results: Empresa[] }>('http://209.97.151.222:8003/api/v1/empresa/');
      if (empresasResult?.results) setEmpresas(empresasResult.results);
    };

    validarToken();
  }, [router]);

  useEffect(() => {
    if (form.empresa) {
      apiGet<{ results: Filial[] }>(`http://209.97.151.222:8003/api/v1/filial/?empresa=${form.empresa}`)
        .then(data => {
          if (data?.results) setFiliais(data.results);
        });
    } else {
      setFiliais([]);
    }
  }, [form.empresa]);

  const carregarRelatorio = async () => {
    setLoading(true); // Indica que o carregamento começou

    try {
      const query = new URLSearchParams();
      if (filtros.empresa) query.append('empresa', filtros.empresa);
      if (filtros.filial) query.append('filial', filtros.filial);

      const resultado = await apiGet<{ results: any[] }>(
        `http://209.97.151.222:8003/api/v1/endereco-bloqueio/?empresa=${empresaSelecionada}&filial=${filialSelecionada}`
      );
      if (resultado?.results) {
        setDadosRelatorio(resultado.results);
      } else {
        addNotification('warning', 'Atenção', 'Nenhum dado encontrado para o relatório.');
      }
    } catch (error) {
      console.error('Erro ao carregar relatório:', error);
      addNotification('danger', 'Erro', 'Erro ao carregar relatório de bloqueios.');
    } finally {
      setLoading(false); // Finaliza o carregamento
    }
  };

  {/*useEffect(() => {
    carregarRelatorio();
  }, []);*/}

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked, maxLength } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    setLimiteAtingido(prev => ({
      ...prev,
      [name]: maxLength !== -1 && value.length >= maxLength,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validação obrigatória para todos os campos exceto 'ativo'
    if (!form.empresa?.trim() || !form.filial?.trim() || !form.codigo?.trim() || !form.descricao?.trim()) {
      addNotification('warning', 'Campos obrigatórios', 'Todos os campos são obrigatórios!');
      return;
    }

    // Garante que ativo sempre seja true
    const payload = { ...form, ativo: true };

    const resultado = await apiClient.post('/endereco-bloqueio/', payload);

    if (resultado.success) {
      addNotification('success', 'Sucesso', 'Bloqueio cadastrado com sucesso!');
      setForm({
        empresa: empresaSelecionada,
        filial: filialSelecionada,
        codigo: '',
        descricao: '',
        ativo: true
      });
    } else {
      addNotification('danger', 'Erro', `Erro ao efetivar Bloqueio: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
    }
  };

  const fields = [
    {
      name: 'empresa',
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Empresa</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.empresa,
      onChange: handleChange,
      type: 'text',
      maxLength: 2,
      onSearch: () => setShowModalEmpresa(true),
    },
    {
      name: 'filial',
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Filial</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.filial,
      onChange: handleChange,
      type: 'text',
      maxLength: 4,
      onSearch: () => {
        if (!form.empresa) {
          addNotification('warning', 'Atenção', 'Selecione primeiro uma empresa!');
          return;
        }
        setShowModalFilial(true);
      },
    },
    {
      name: 'codigo',
      label: 'Código *',
      value: form.codigo,
      onChange: handleChange,
      type: 'text',
      maxLength: 4,
    },
    {
      name: 'descricao',
      label: 'Descrição *',
      value: form.descricao,
      onChange: handleChange,
      type: 'text',
      maxLength: 20,
    },
    { name: 'ativo', label: 'Ativo', value: form.ativo, onChange: handleChange, type: 'checkbox' },
  ];

  const renderCampo = (coluna: Coluna, valor: any) => {
    if (coluna.chave === 'ativo') {
      return valor ? 'Sim' : 'Não';
    }
    return valor;
  };

  // Calcula o total de páginas
  const totalPaginas = Math.ceil(dadosRelatorio.length / itensPorPagina);

  // Dados paginados
  const dadosPaginados = dadosRelatorio.slice((paginaAtual - 1) * itensPorPagina, paginaAtual * itensPorPagina);

  const handlePaginaAnterior = () => {
    if (paginaAtual > 1) {
      setPaginaAtual(paginaAtual - 1);
    }
  };

  const handleProximaPagina = () => {
    if (paginaAtual < totalPaginas) {
      setPaginaAtual(paginaAtual + 1);
    }
  };

  const handlePaginaEspecifica = (pagina: number) => {
    if (pagina >= 1 && pagina <= totalPaginas) {
      setPaginaAtual(pagina);
    }
  };

  return (
    <>
      <FormCad
        fields={fields}
        onSubmit={handleSubmit}
        titulo="Bloqueio de Endereço"
        caminho="Estoque > Bloqueio Endereço"
      >
        {/* Modais de seleção */}
        {showModalEmpresa && (
          <SelectModal
            title="Selecionar Empresa"
            url="http://209.97.151.222:8003/api/v1/empresa/"
            displayField={(item: Empresa) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(empresa: Empresa) => {
              setForm({ ...form, empresa: empresa.codigo, filial: '' });
              setShowModalEmpresa(false);
            }}
            onClose={() => setShowModalEmpresa(false)}
          />
        )}
        {showModalFilial && (
          <SelectModal
            title="Selecionar Filial"
            url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${form.empresa}`}
            displayField={(item: Filial) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(filial: Filial) => {
              setForm({ ...form, filial: filial.codigo });
              setShowModalFilial(false);
            }}
            onClose={() => setShowModalFilial(false)}
          />
        )}
        
        {/* Botão padrão */}
        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
          <BotaoPadrao
            label="Cancelar"
            onClick={() => setForm({
              empresa: '',
              filial: '',
              codigo: '',
              descricao: '',
              ativo: true
            })}
            tipo="vermelho"
          />
          <BotaoPadrao
            label="Salvar"
            type="submit"
            onClick={undefined}
            tipo="verde"
          />
        </div>
      </FormCad>
        {/* Loader */}
        {loading && (
          <div className="d-flex justify-content-center" style={{ marginTop: '1rem' }}>
            <div className="spinner-border" role="status">
              <span className="sr-only">Loading...</span>
            </div>
          </div>
        )}
      {/* Filtros para o relatório */}
      <div style={{ marginTop: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <BotaoPadrao
            label="Filtrar"
            onClick={carregarRelatorio}
            tipo="verde"
          />
        </div>
      </div>

      {/* Relatório de bloqueios */}
      <div style={{ marginTop: '1rem' }}>
        <h2 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>Relatório de Bloqueios</h2>
        <TabelaGenerica
          colunas={colunasRelatorio}
          dados={dadosPaginados.length > 0 ? dadosPaginados : [Object.fromEntries(colunasRelatorio.map(col => [col.chave, '']))]}
          desativarEdicao={true}
          desativarExclusao={true}
          apiEndpoint={''}
          onEditar={() => {}}
          onDeletar={() => {}}
          renderCampo={renderCampo}
        />

        {/* Mensagem de "Nenhum dado encontrado" */}
        {dadosRelatorio.length === 0 && (
          <div style={{ textAlign: 'center', marginTop: '1rem', fontSize: '1rem', color: '#666' }}>
            Nenhum dado encontrado.
          </div>
        )}

        {/* Paginação */}
        <nav aria-label="Page navigation example" style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center' }}>
          <ul className="pagination">
            {/* Botão "Previous" */}
            <li className={`page-item ${paginaAtual === 1 ? 'disabled' : ''}`}>
              <button className="page-link" onClick={handlePaginaAnterior}>Previous</button>
            </li>

            {/* Mostra até 5 páginas, ajustando o intervalo conforme necessário */}
            {Array.from({ length: Math.min(5, totalPaginas) }, (_, i) => {
              const startPage = Math.max(1, paginaAtual - 2); // Define o início do intervalo
              const page = startPage + i;
              if (page > totalPaginas) return null; // Não exibe páginas além do total
              return (
                <li
                  key={page}
                  className={`page-item ${paginaAtual === page ? 'active' : ''}`}
                >
                  <button className="page-link" onClick={() => handlePaginaEspecifica(page)}>
                    {page}
                  </button>
                </li>
              );
            })}

            {/* Botão "Next" */}
            <li className={`page-item ${paginaAtual === totalPaginas ? 'disabled' : ''}`}>
              <button className="page-link" onClick={handleProximaPagina}>Next</button>
            </li>
          </ul>
        </nav>
      </div>
    </>
  );
}
