'use client';
import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { format } from 'date-fns';
import * as XLSX from 'xlsx';

import { useUserContext } from '@/contexts/UserContext';
import { refreshTokenIfNeeded } from '@/services/auth';

import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import SelectModal from '@/components/GetApi/ModalGet';
import Modal from 'react-bootstrap/esm/Modal';
import { Coluna } from '@/components/TabelaGenerica/TabelaGenerica';
//import SelectModal from '@/components/GetApi/ModalGet';// Certifique-se de ter um componente Modal disponível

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

interface Item {
  produto: string;
  quantidade_a_receber: number;
  quantidade_recebida: number;
  uz: string;
  data_insert: string;
}

interface Dado {
  codigo: string;
  nota_fiscal: string;
  status: string;
  tipo: string;
  data_insert: string;
  itens: Item[];
}

interface FormData {
  [x: string]: any;
  empresa: string;
  filial: string;
  status?: string;
  tipo?: string;
}

export default function RelRec() {
  const { tema } = useTheme();
  const router = useRouter();

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [form, setForm] = useState<FormData>({
    empresa: '',
    filial: '',
    status: '',
    tipo: '',
  });

  const exportarExcel = () => {
  // Supondo que 'dados' é o array de notas e 'selecionadas' são as flegadas
  const selecionadas = dados.filter(nota => notasFlegadas.includes(nota.nota_fiscal));
  const worksheet = XLSX.utils.json_to_sheet(selecionadas);
 const workbook = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(workbook, worksheet, 'Notas Flegadas');
  XLSX.writeFile(workbook, 'notas_flegadas.xlsx');
};

  const [notaFiscal, setNotaFiscal] = useState<string>('');
  const [dados, setDados] = useState<Dado[]>([]);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [itensModal, setItensModal] = useState<Item[] | null>(null); // Estado para armazenar os itens do modal
  const [itensSelecionados, setItensSelecionados] = useState<Item[] | null>(null); // Estado para armazenar os itens selecionados
  const [notaSelecionada, setNotaSelecionada] = useState<string | null>(null); // Estado para armazenar a nota fiscal selecionada
  const [dadosNotaSelecionada, setDadosNotaSelecionada] = useState<Dado | null>(null); // Estado para armazenar os dados da nota selecionada

  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const itensPorPagina = 20; // Define o número máximo de itens por página

  const nomesColunas: { [key: string]: string } = {
    selecionado: 'Selecionar',
    codigo: 'Código',
    nota_fiscal: 'Nota Fiscal',
    tipo: 'Tipo',
    status: 'Status',
    data_insert: 'Data',
    itens: 'Itens',
  };

  const [notasFlegadas, setNotasFlegadas] = useState<string[]>([]);
  // Atualiza os valores de empresa e filial ao carregar a página
  useEffect(() => {
    setForm({
      empresa: empresaSelecionada || '',
      filial: filialSelecionada || '',
    });
  }, [empresaSelecionada, filialSelecionada]);

  // Dispara a consulta automaticamente quando empresa e filial estão preenchidos
  useEffect(() => {
    if (form.empresa && form.filial) {
      handleConsulta(false); // Faz a consulta sem exibir alert
    }
  }, [form.empresa, form.filial]);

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

  useEffect(() => {
    setForm({
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    });
  }, [empresaSelecionada, filialSelecionada]);

  useEffect(() => {
    setTotalPaginas(Math.ceil(dados.length / itensPorPagina));
  }, [dados]);

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleConsulta = async (mostrarAlert: boolean = true) => {
    const filtros = { empresa: form.empresa, filial: form.filial, notaFiscal, status: form.status, tipo: form.tipo };
    if (mostrarAlert) {
      // alert(`🔍 Consultando com os filtros:\n${JSON.stringify(filtros, null, 2)}`);
    }

    try {
      const token = localStorage.getItem('accessToken');
      let url = `http://209.97.151.222:8003/api/v1/recebimento/?empresa=${form.empresa}&filial=${form.filial}`;
      if (notaFiscal) url += `&nota_fiscal=${notaFiscal}`;
      if (form.status) url += `&status=${form.status}`;
      if (form.tipo) url += `&tipo=${form.tipo}`;

      const response = await fetch(url, {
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
        return;
      }
      const formatarData = (data_insert: string) => {
        if (!data_insert) return "";
        try {
          const [data, hora] = data_insert.split("T");
          const [ano, mes, dia] = data.split("-");
          const horaFormatada = hora.split(".")[0]; // Remove milissegundos, se existirem
          return `${dia}/${mes}/${ano} ${horaFormatada}`;
        } catch (error) {
          console.error("Erro ao formatar a data:", error);
          return "Formato de data inválido";
        }
      };
      
      const dadosFormatados: Dado[] = json.results.map((item: any) => ({
        codigo: item.codigo,
        nota_fiscal: item.nota_fiscal,
        tipo: item.tipo,
        status: item.status,
        data_insert: formatarData(item.data_insert),
        itens: item.itens.map((it: any) => ({
          produto: it.produto,
          quantidade_a_receber: it.quantidade_a_receber,
          quantidade_recebida: it.quantidade_recebida,
          uz: it.uz,
          data_insert: formatarData(it.data_insert),
        })),
      }));

      setDados(dadosFormatados);
    } catch (error) {
      console.error('Erro ao consultar API:', error);
      if (mostrarAlert) alert('Erro ao consultar API. Veja o console para detalhes.');
    }
  };

  const dadosPaginados = dados.slice((paginaAtual - 1) * itensPorPagina, paginaAtual * itensPorPagina);

  // Função para abrir o modal com os itens
  const handleVerItens = (notaFiscal: string, itens: Item[], dadosNota: Dado) => {
    if (notaSelecionada === notaFiscal) {
      setNotaSelecionada(null); // Oculta os itens se a mesma nota for clicada novamente
      setItensSelecionados(null);
      setDadosNotaSelecionada(null);
    } else {
      setNotaSelecionada(notaFiscal); // Exibe os itens da nota selecionada
      setItensSelecionados(itens);
      setDadosNotaSelecionada(dadosNota);
    }
  };

  // Função para fechar o modal
  const handleFecharModal = () => {
    setItensModal(null);
  };

  const handleFecharItens = () => {
    setItensSelecionados(null);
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
      name: 'notaFiscal',
      label: 'Nota Fiscal',
      value: form.notaFiscal,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'status',
      label: 'Status',
      value: form.status,
      onChange: handleChange,
      type: 'select',
      options: [
        { value: '', label: 'Todos' },
        { value: 'Pendente', label: 'Pendente' },
        { value: 'Finalizado', label: 'Finalizado' },
        { value: 'Cancelado', label: 'Cancelado' },
      ],
    },
    {
      name: 'tipo',
      label: 'Tipo',
      value: form.tipo,
      onChange: handleChange,
      type: 'select',
      options: [
        { value: '', label: 'Todos' },
        { value: 'Normal', label: 'Normal' },
        { value: 'Urgente', label: 'Urgente' },
      ],
    },
  ];

  const colunasTabela: Coluna[] = [
    { chave: 'codigo', titulo: 'Código' },
    { chave: 'nota_fiscal', titulo: 'Nota Fiscal' },
    { chave: 'tipo', titulo: 'Tipo' },
    { chave: 'status', titulo: 'Status' },
    { chave: 'data_insert', titulo: 'Data' },
    {
      chave: 'itens',
      titulo: 'Itens',
      render: (item: Dado) => (
        <button
          onClick={() => setItensModal(item.itens)}
          style={{
            background: '#007bff',
            color: '#fff',
            border: 'none',
            padding: '0.5rem 1rem',
            borderRadius: '4px',
            cursor: 'pointer',
          }}
        >
          Ver Itens
        </button>
      ),
    },
  ];


  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleConsulta();
      }}
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        padding: '2rem',
        gap: '1.5rem',
        background: 'linear-gradient(90deg, #f5f7fa 0%, #c3cfe2 100%)', // Alterado para gradiente
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      }}
    >
      <h1 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#343a40' }}>
       Consulta de Pedido de Recebimento
      </h1>

      <div
        style={{
          display: 'flex',
          gap: '1rem',
          flexWrap: 'wrap',
          alignItems: 'flex-end', // Alinha os botões com os campos
        }}
      >
        {/* ...empresa e filial... */}
        <InputForm
          label="Empresa"
          name="empresa"
          value={form.empresa}
          onChange={handleChange}
          maxLength={2}
          onSearch={() => setShowModalEmpresa(true)}
          flex={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined} 
                />
        {showModalEmpresa && (
          <SelectModal
            title="Selecionar Empresa"
            url="http://209.97.151.222:8003/api/v1/empresa/"
            displayField={(item: Empresa) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(empresa: Empresa) => {
              setForm((prev) => ({ ...prev, empresa: empresa.codigo, filial: '' }));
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
            if (!form.empresa) {
              alert('Selecione primeiro uma empresa!');
              return;
            }
            setShowModalFilial(true);
          } }
          flex={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}        />
        {showModalFilial && (
          <SelectModal
            title="Selecionar Filial"
            url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${form.empresa}`}
            displayField={(item: Filial) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(filial: Filial) => {
              setForm((prev) => ({ ...prev, filial: filial.codigo }));
              setShowModalFilial(false);
            }}
            onClose={() => setShowModalFilial(false)}
          />
        )}

        <InputForm
          label="Nota Fiscal"
          name="notaFiscal"
          value={notaFiscal}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setNotaFiscal(e.target.value)}
          flex={undefined}
          maxLength={undefined}
          onSearch={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}        />

        {/* Filtro Status */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label htmlFor="status">Status</label>
          <select
            name="status"
            id="status"
            value={form.status}
            onChange={handleChange}
            style={{ padding: '0.5rem', borderRadius: 4, border: '1px solid #ccc' }}
          >
            <option value="">Todos</option>
            <option value="Pendente">Pendente</option>
            <option value="Finalizado">Finalizado</option>
            <option value="Cancelado">Cancelado</option>
          </select>
        </div>

        {/* Filtro Tipo */}
        <div style={{ display: 'flex', flexDirection: 'column' }}>
          <label htmlFor="tipo">Tipo</label>
          <select
            name="tipo"
            id="tipo"
            value={form.tipo}
            onChange={handleChange}
            style={{ padding: '0.5rem', borderRadius: 4, border: '1px solid #ccc' }}
          >
            <option value="">Todos</option>
            <option value="Normal">Normal</option>
            <option value="Urgente">Urgente</option>
            {/* Adicione outros tipos conforme necessário */}
          </select>
        </div>

        {/* Botões na mesma linha */}
        <div
          style={{
            display: 'flex',
            gap: '0.5rem',
          }}
        >
          <BotaoPadrao label="Consultar" type="submit" onClick={undefined} tipo="verde" />
          <BotaoPadrao
            label="Cancelar"
            onClick={() => setForm({ empresa: '', filial: '', status: '', tipo: '' })}
            tipo="vermelho"
          />
          <BotaoPadrao type="button" label="Exportar Excel" onClick={exportarExcel} />
        </div>
      </div>

      <div style={{ marginTop: '2rem', overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            backgroundColor: '#fff',
            color: '#343a40',
            borderRadius: '8px',
            overflow: 'hidden',
          }}
        >
          
          <thead>
            <tr>
              {Object.keys(nomesColunas).map((coluna, index) => (
                <th
                  key={index}
                  style={{
                    border: '1px solid #dee2e6',
                    padding: '0.75rem',
                    backgroundColor: '#e9ecef',
                    fontWeight: 'bold',
                    textAlign: 'left',
                    width: coluna === 'selecionado' ? '30px' : undefined, // alterado de 60px para 30px
                  }}
                >
                  {nomesColunas[coluna]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dadosPaginados.length > 0 ? (
              dadosPaginados.map((item, index) => (
                <>
                  <tr key={`nota-${index}`}>
                    {/* Adicionar o checkbox como primeira coluna */}
                    <td style={{ width: '30px' }}> {/* alterado de 60px para 30px */}
                      <input
                        type="checkbox"
                        checked={notasFlegadas.includes(item.nota_fiscal)}
                        onChange={() => {
                          setNotasFlegadas(prev =>
                            prev.includes(item.nota_fiscal)
                              ? prev.filter(nf => nf !== item.nota_fiscal)
                              : [...prev, item.nota_fiscal]
                          );
                        }}
                      />
                    </td>
                    {/* Renderizar as demais colunas */}
                    {Object.keys(nomesColunas).filter(coluna => coluna !== 'selecionado').map((coluna, idx) => (
                      <td
                        key={idx}
                        style={{
                          border: '1px solid #dee2e6',
                          padding: '0.75rem',
                          textAlign: 'left',
                        }}
                      >
                        {coluna === 'itens' ? (
                          <button
                            onClick={() => handleVerItens(item.nota_fiscal, item.itens, item)}
                            style={{
                              background: '#007bff',
                              color: '#fff',
                              border: 'none',
                              padding: '0.5rem 1rem',
                              borderRadius: '4px',
                              cursor: 'pointer',
                            }}
                          >
                            {notaSelecionada === item.nota_fiscal ? 'Ocultar Itens' : 'Ver Itens'}
                          </button>
                        ) : (
                          String(item[coluna as keyof Dado] ?? '')
                        )}
                      </td>
                    ))}
                  </tr>
                  {notaSelecionada === item.nota_fiscal && (
                    <tr key={`itens-${index}`}>
                      <td colSpan={Object.keys(nomesColunas).length} style={{ padding: '1rem', backgroundColor: '#f8f9fa' }}>
                        <h5 style={{ marginBottom: '1rem' }}>Detalhes da Nota Fiscal</h5>
                        {dadosNotaSelecionada && (
                          <div style={{ marginBottom: '1rem' }}>
                            <p><strong>Código:</strong> {dadosNotaSelecionada.codigo}</p>
                            <p><strong>Nota Fiscal:</strong> {dadosNotaSelecionada.nota_fiscal}</p>
                            <p><strong>Status:</strong> {dadosNotaSelecionada.status}</p>
                            <p><strong>Tipo:</strong> {dadosNotaSelecionada.tipo}</p>
                            <p><strong>Data:</strong> {dadosNotaSelecionada.data_insert}</p>
                          </div>
                        )}
                        <h5 style={{ marginBottom: '1rem' }}>Itens da Nota Fiscal</h5>
                        {itensSelecionados && itensSelecionados.length > 0 ? (
                          <table style={{ width: '100%', borderCollapse: 'collapse', marginBottom: '1rem' }}>
                            <thead>
                              <tr>
                                <th style={{ border: '1px solid #dee2e6', padding: '0.5rem', textAlign: 'left' }}>Produto</th>
                                <th style={{ border: '1px solid #dee2e6', padding: '0.5rem', textAlign: 'left' }}>Qtd. a Receber</th>
                                <th style={{ border: '1px solid #dee2e6', padding: '0.5rem', textAlign: 'left' }}>Qtd. Recebida</th>
                                <th style={{ border: '1px solid #dee2e6', padding: '0.5rem', textAlign: 'left' }}>UZ</th>
                                <th style={{ border: '1px solid #dee2e6', padding: '0.5rem', textAlign: 'left' }}>Data</th>
                              </tr>
                            </thead>
                            <tbody>
                              {itensSelecionados.map((it, i) => (
                                <tr key={i}>
                                  <td style={{ border: '1px solid #dee2e6', padding: '0.5rem' }}>{it.produto}</td>
                                  <td style={{ border: '1px solid #dee2e6', padding: '0.5rem' }}>{it.quantidade_a_receber}</td>
                                  <td style={{ border: '1px solid #dee2e6', padding: '0.5rem' }}>{it.quantidade_recebida}</td>
                                  <td style={{ border: '1px solid #dee2e6', padding: '0.5rem' }}>{it.uz}</td>
                                  <td style={{ border: '1px solid #dee2e6', padding: '0.5rem' }}>{it.data_insert}</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        ) : (
                          <p>Nenhum item encontrado.</p>
                        )}
                        <button
                          onClick={() => handleVerItens(item.nota_fiscal, item.itens, item)}
                          style={{
                            background: '#dc3545',
                            color: '#fff',
                            border: 'none',
                            padding: '0.5rem 1rem',
                            borderRadius: '4px',
                            cursor: 'pointer',
                          }}
                        >
                          Fechar
                        </button>
                      </td>
                    </tr>
                  )}
                </>
              ))
            ) : (
              <tr>
                <td
                  colSpan={Object.keys(nomesColunas).length}
                  style={{
                    border: '1px solid #dee2e6',
                    padding: '0.75rem',
                    textAlign: 'center',
                    color: '#6c757d',
                  }}
                >
                  Nenhum dado encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Paginação Bootstrap */}
        <nav aria-label="Page navigation example" style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
          <ul className="pagination">
            <li className={`page-item${paginaAtual === 1 ? ' disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => setPaginaAtual((prev) => Math.max(prev - 1, 1))}
              >
                Anterior
              </button>
            </li>
            {Array.from({ length: Math.min(5, totalPaginas) }, (_, i) => i + 1).map((pagina) => (
              <li key={pagina} className={`page-item${paginaAtual === pagina ? ' active' : ''}`}>
                <button
                  className="page-link"
                  onClick={() => setPaginaAtual(pagina)}
                >
                  {pagina}
                </button>
              </li>
            ))}
            {totalPaginas > 5 && (
              <>
                <li className="page-item disabled">
                  <span className="page-link">...</span>
                </li>
                <li className={`page-item${paginaAtual === totalPaginas ? ' active' : ''}`}>
                  <button
                    className="page-link"
                    onClick={() => setPaginaAtual(totalPaginas)}
                  >
                    {totalPaginas}
                  </button>
                </li>
              </>
            )}
            <li className={`page-item${paginaAtual === totalPaginas ? ' disabled' : ''}`}>
              <button
                className="page-link"
                onClick={() => setPaginaAtual((prev) => Math.min(prev + 1, totalPaginas))}
              >
                Próximo
              </button>
            </li>
          </ul>
        </nav>
      </div>

      {/* Modal para exibir os itens */}
      {itensModal && (
        <Modal show onHide={handleFecharModal}>
          <Modal.Header closeButton>
            <Modal.Title>Itens da Nota Fiscal</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <h5>Nota Fiscal: {notaSelecionada}</h5>
            {itensModal.itens.length > 0 ? (
              <ul>
                {itensModal.itens.map((it, i) => (
                  <li key={i}>
                    Produto: {it.produto}, Qtd. a Receber: {it.quantidade_a_receber}, Qtd. Recebida: {it.quantidade_recebida}, UZ: {it.uz}
                  </li>
                ))}
              </ul>
            ) : (
              <p>Nenhum item encontrado.</p>
            )}
          </Modal.Body>
          <Modal.Footer>
            <button
              onClick={handleFecharModal}
              style={{
                background: '#dc3545',
                color: '#fff',
                border: 'none',
                padding: '0.5rem 1rem',
                borderRadius: '4px',
                cursor: 'pointer',
              }}
            >
              Fechar
            </button>
          </Modal.Footer>
        </Modal>
      )}
    </form>
  );
}