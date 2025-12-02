import { useEffect, useState } from 'react';
import Head from 'next/head';
import { apiClient } from '@/services/api/apiClient';
import SelectModal from '@/components/GetApi/ModalGet'; // Importando o componente SelectModal

// Tipos
type FuncaoEtiqueta = {
  funcao: string;
  descricao: string;
  exemplo?: string;
  tipo?: string;
  fixo?: string[];
  campos_substituives: (string | { [key: string]: string[] })[];
};

export default function HelperImpUnico() {
    const [empresa, setEmpresa] = useState(''); // Estado para a empresa
    const [filial, setFilial] = useState(''); // Estado para a filial
    const [funcoes, setFuncoes] = useState<FuncaoEtiqueta[]>([]);
    const [funcaoSelecionada, setFuncaoSelecionada] = useState<FuncaoEtiqueta | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadingDetalhes, setLoadingDetalhes] = useState(false);
    const [form, setForm] = useState<Record<string, string>>({}); // Estado para o formulário de cadastro
    const [showModalEmpresa, setShowModalEmpresa] = useState(false);
    const [showModalFilial, setShowModalFilial] = useState(false);

  const funcoesPermitidas = ['Picking', 'Endereco', 'Packing_List', 'UZ', 'Pallet_Separacao'];

  useEffect(() => {
    async function fetchFuncoes() {
      try {
        setLoading(true);
        const res = await apiClient.get(`/setup-printer/helper/?empresa=${empresa}&filial=${filial}`);
        const data = res.data || [];
        const filtradas = data.filter((x: FuncaoEtiqueta) => funcoesPermitidas.includes(x.funcao));
        setFuncoes(filtradas);
      } catch {
        setFuncoes([]);
      } finally {
        setLoading(false);
      }
    }

    fetchFuncoes();
  }, [empresa, filial]);

  async function carregarDetalhes(funcao: string) {
    setLoadingDetalhes(true);
    try {
      const res = await apiClient.get(`/setup-printer/helper/?empresa=${empresa}&filial=${filial}&funcao=${funcao}`);
      let data = res.data;
      if (data && !Array.isArray(data)) {
        data = [data];
      }
      const detalhes = (data || []).find((x: FuncaoEtiqueta) => x.funcao === funcao);
      setFuncaoSelecionada(detalhes || null);
      setForm({}); // Limpa o formulário ao selecionar uma nova função
    } catch {
      setFuncaoSelecionada(null);
    } finally {
      setLoadingDetalhes(false);
    }
  }

  function handleFormChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSelectChange(e: React.ChangeEvent<HTMLSelectElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    //("Dados enviados:", form);
    alert("Cadastro realizado com sucesso!");
  }

  return (
    <>
      <Head>
        <title>Funções de Impressão</title>
      </Head>

      <div className="container">
        <h1 className="title">Gerenciador de Funções de Impressão</h1>

        <div className="flex-container">
          {/* Coluna de Cadastro e Funções */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'row',
              gap: '2rem',
              background: '#fff',
              borderRadius: 12,
              boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
              padding: '1.5rem',
              overflowX: 'auto',
            }}
          >
            {/* Cadastro */}
            <div style={{ flex: '1 1 45%' }}>
              <h2 style={{ fontSize: '1.25rem', color: '#333', marginBottom: 16 }}>Cadastro de Impressão</h2>
              {funcaoSelecionada ? (
                <form onSubmit={handleSubmit}>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {/* Campo Tipo */}
                    {funcaoSelecionada.tipo && (
                      <div>
                        <label style={{ fontWeight: 'bold', marginBottom: 4 }}>Tipo</label>
                        <select
                          name="tipo"
                          value={form.tipo || funcaoSelecionada.tipo}
                          onChange={handleSelectChange}
                          style={{
                            width: '100%',
                            padding: '0.5rem',
                            borderRadius: '6px',
                            border: '1px solid #ccc',
                          }}
                        >
                          <option value={funcaoSelecionada.tipo}>{funcaoSelecionada.tipo}</option>
                        </select>
                      </div>
                    )}

                    {/* Campo Fixo */}
                    {funcaoSelecionada.fixo && (
                      <div>
                        <label style={{ fontWeight: 'bold', marginBottom: 4 }}>Fixo</label>
                        <select
                          name="fixo"
                          value={form.fixo || ''}
                          onChange={handleSelectChange}
                          style={{
                            width: '100%',
                            padding: '0.5rem',
                            borderRadius: '6px',
                            border: '1px solid #ccc',
                          }}
                        >
                          <option value="">Selecione</option>
                          {funcaoSelecionada.fixo.map((opcao, idx) => (
                            <option key={idx} value={opcao}>
                              {opcao}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Campos Substituíveis */}
                    {funcaoSelecionada.campos_substituives.map((campo, idx) => {
                      if (typeof campo === 'string') {
                        const campoNome = campo.replace(/{{|}}/g, '');
                        const label = campoNome === 'filial' ? 'Filial' : campoNome;
                        return (
                          <div key={idx}>
                            <label style={{ fontWeight: 'bold', marginBottom: 4 }}>{label}</label>
                            <input
                              type="text"
                              name={campoNome}
                              value={form[campoNome] || ''}
                              onChange={handleFormChange}
                              style={{
                                width: '100%',
                                padding: '0.5rem',
                                borderRadius: '6px',
                                border: '1px solid #ccc',
                              }}
                            />
                          </div>
                        );
                      } else {
                        return Object.entries(campo).map(([key, values]) => (
                          <div key={key}>
                            <label style={{ fontWeight: 'bold', marginBottom: 4 }}>{key}</label>
                            <input
                              type="text"
                              name={key}
                              value={form[key] || ''}
                              onChange={handleFormChange}
                              style={{
                                width: '100%',
                                padding: '0.5rem',
                                borderRadius: '6px',
                                border: '1px solid #ccc',
                              }}
                            />
                          </div>
                        ));
                      }
                    })}
                  </div>
                  <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'flex-end', gap: '1rem' }}>
                    <button
                      type="button"
                      onClick={() => setForm({})}
                      style={{
                        padding: '0.5rem 1rem',
                        background: '#f44336',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                      }}
                    >
                      Cancelar
                    </button>
                    <button
                      type="submit"
                      style={{
                        padding: '0.5rem 1rem',
                        background: '#4caf50',
                        color: '#fff',
                        border: 'none',
                        borderRadius: '6px',
                        cursor: 'pointer',
                      }}
                    >
                      Salvar
                    </button>
                  </div>
                </form>
              ) : (
                <p style={{ color: '#888', fontStyle: 'italic' }}>Selecione uma função para iniciar o cadastro.</p>
              )}
            </div>

            {/* Modais para Empresa e Filial */}
            {showModalEmpresa && (
              <SelectModal
                title="Selecionar Empresa"
                url="http://209.97.151.222:8003/api/v1/empresa/"
                displayField={(item: { codigo: string; nome_fantasia: string }) =>
                  `${item.codigo} - ${item.nome_fantasia}`
                }
                onSelect={(empresa: { codigo: string }) => {
                  setEmpresa(empresa.codigo);
                  setFilial(''); // Limpa a filial ao alterar a empresa
                  setForm((prev) => ({ ...prev, empresa: empresa.codigo, filial: '' }));
                  setShowModalEmpresa(false);
                }}
                onClose={() => setShowModalEmpresa(false)}
              />
            )}
            {showModalFilial && (
              <SelectModal
                title="Selecionar Filial"
                url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${empresa}`}
                displayField={(item: { codigo: string; nome_fantasia: string }) =>
                  `${item.codigo} - ${item.nome_fantasia}`
                }
                onSelect={(filial: { codigo: string }) => {
                  setFilial(filial.codigo);
                  setForm((prev) => ({ ...prev, filial: filial.codigo }));
                  setShowModalFilial(false);
                }}
                onClose={() => setShowModalFilial(false)}
              />
            )}

            {/* Lista de Funções */}
            <div style={{ flex: '1 1 55%' }}>
              <h2 style={{ fontSize: '1.25rem', color: '#333', marginBottom: 16 }}>Funções</h2>
              {loading ? (
                <p>Carregando...</p>
              ) : (
                <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                  <thead>
                    <tr style={{ background: '#f0f0f0' }}>
                      <th style={{ textAlign: 'left', padding: '8px' }}>Função</th>
                      <th style={{ textAlign: 'left', padding: '8px' }}>Descrição</th>
                    </tr>
                  </thead>
                  <tbody>
                    {funcoes.map((f) => (
                      <tr
                        key={f.funcao}
                        onClick={() => carregarDetalhes(f.funcao)}
                        style={{
                          cursor: 'pointer',
                          backgroundColor: funcaoSelecionada?.funcao === f.funcao ? '#e3f2fd' : undefined,
                          transition: 'background 0.2s',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#e3f2fd')}
                        onMouseLeave={(e) => {
                          if (funcaoSelecionada?.funcao === f.funcao) {
                            e.currentTarget.style.backgroundColor = '#e3f2fd';
                          } else {
                            e.currentTarget.style.backgroundColor = '#fff';
                          }
                        }}
                      >
                        <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>{f.funcao}</td>
                        <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>{f.descricao}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
                
              {/* Linha preta antes dos detalhes da função */}
              <hr
                style={{
                  width: '100%',
                  border: 'none',
                  borderTop: '2px solid #000',
                  margin: '1rem 0',
                }}
              />

              {/* Detalhes da Função */}
              <div>
                {loadingDetalhes ? (
                  <p style={{ color: '#888', fontSize: 16 }}>Carregando detalhes...</p>
                ) : funcaoSelecionada ? (
                  <div>
                    <h3>{funcaoSelecionada.funcao}</h3>
                    <p>{funcaoSelecionada.descricao}</p>
                    {funcaoSelecionada.exemplo && <p><b>Exemplo:</b> {funcaoSelecionada.exemplo}</p>}
                  </div>
                ) : (
                  <p style={{ color: '#888', fontStyle: 'italic', fontSize: 16 }}>
                    Clique em uma função para ver os detalhes.
                  </p>
                )}

                {/* Estrutura para incluir uma imagem específica para a função Picking */}
                {funcaoSelecionada?.funcao === 'Picking' && (
                  <div style={{ marginTop: '1rem', textAlign: 'center' }}>
                    <img
                      src="/etiq.png" // Certifique-se de que o arquivo etiq.png está na pasta public
                      alt="Etiqueta Picking"
                      style={{
                        maxWidth: '100%',
                        height: 'auto',
                        borderRadius: '8px',
                        boxShadow: '0 2px 12px rgba(0, 0, 0, 0.1)',
                      }}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}