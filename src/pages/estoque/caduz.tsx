'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { refreshTokenIfNeeded } from '@/services/auth';
import { useRouter } from 'next/router';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import { addNotification } from '@/components/Notificacao/notification';
import { ReactNotifications } from 'react-notifications-component';

import FormCad from '@/components/Form/FormCad';
import SelectModal from '@/components/GetApi/ModalGet';
import BotaoPadrao from '@/components/Button/BotaoPadrao';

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

interface Uz {
  id: number;
  numero: number;
  ativo: boolean;
  // ...outros campos...
}

interface FormData {
  empresa: string;
  filial: string;
  uz?: string;
}

export default function CadastroUz() {
  const router = useRouter();
  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const [form, setForm] = useState<FormData>({
    empresa: empresaSelecionada,
    filial: filialSelecionada,
    uz: '',
  });

  const [uzCriados, setUzCriados] = useState<number[]>([]);
  // Estado para armazenar os dados do relatório
  const [dadosRelatorio, setDadosRelatorio] = useState<any[]>([]);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const itensPorPagina = 20;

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
    setForm((prevForm) => ({
      ...prevForm,
      [name]: value,
    }));

    setLimiteAtingido(prev => ({
      ...prev,
      [name]: maxLength !== -1 && value.length >= maxLength,
    }));
  };

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    }));
  }, [empresaSelecionada, filialSelecionada]);

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    // Validação obrigatória para empresa e filial
    if (!form.empresa || !form.filial) {
      addNotification(
        'warning',
        'Campos obrigatórios',
        'Preencha todos os campos antes de salvar.',
        'top-center' // Alterado para garantir que a posição seja visível
      );
      return;
    }

     //('Dados a serem enviados:', form);

    try {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        addNotification(
          'danger',
          'Usuário não autenticado',
          'Faça login novamente antes de continuar.',
          'top-left'
        );
        return;
      }

      const resultado = await apiClient.post('/unitizador/', {
        ...form,
      });

      if (resultado.success) {
        const numeroUz = resultado.data?.numero;

        if (numeroUz) {
          try {
            //('Iniciando POST de impressão para o UZ:', numeroUz); // Log para depuração
            const impuz = await fetch("http://209.97.151.222:8003/api/v1/setup-printer/printing/uz/", {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${localStorage.getItem('accessToken')}`,
              },
              body: JSON.stringify({
                "empresa": form.empresa,
                "filial": form.filial,
                "uz": numeroUz,
                "qtd": 1,
              }),
            });

            if (impuz.ok) {
              const responseData = await impuz.json();
              //('Resposta do POST de impressão:', responseData); // Log para depuração
              addNotification('info', 'Impressão realizada', 'Etiqueta do UZ impressa com sucesso.');
            } else {
              console.error('Erro na resposta do POST de impressão:', impuz.status, impuz.statusText);
              addNotification('warning', 'Erro na impressão', 'Não foi possível imprimir a etiqueta do UZ.');
            }
          } catch (error) {
            console.error('Erro ao tentar imprimir a etiqueta do UZ:', error);
            addNotification('danger', 'Erro na impressão', 'Erro ao tentar imprimir a etiqueta do UZ. Verifique o console para mais detalhes.');
          }
        } else {
          console.warn('Número do UZ não encontrado na resposta da API.');
          addNotification('warning', 'Número do UZ não encontrado', 'Não foi possível obter o número do UZ para impressão.');
        }
      } else {
        addNotification(
          'danger',
          'Erro ao cadastrar',
          'Verifique os dados e tente novamente.',
          'top-left'
        );
      }


       //('Resposta da API:', resultado.data);

      // Adiciona o número retornado pela API na lista
      if (resultado.data && resultado.data.numero) {
        setUzCriados(prev => [...prev, resultado.data.numero]);
      }
    } catch (error) {
      if (error instanceof Error) {
        console.error("Erro ao enviar requisição:", error);
        addNotification(
          'danger',
          'Erro ao Conectar',
          `Erro ao conectar com o servidor. Detalhes: ${error.message}`,
          'top-right'
        );
      } else {
        console.error("Erro desconhecido ao enviar requisição:", error);
        addNotification(
          'danger',
          'Erro ao Conectar',
          "Erro ao conectar com o servidor. Verifique os logs para mais detalhes.",
          'top-right'
        );
      }
    }
  };

  // Função para carregar os dados do relatório com paginação
  const carregarRelatorio = async (pagina = 1) => {
    setLoading(true); // Indica que o carregamento começou

    try {
      const query = new URLSearchParams();
      if (form.empresa) query.append('empresa', form.empresa);
      if (form.filial) query.append('filial', form.filial);
      query.append('limit', itensPorPagina.toString());
      query.append('offset', ((pagina - 1) * itensPorPagina).toString());

      const resultado = await fetch(
        `http://209.97.151.222:8003/api/v1/unitizador/?${query.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
          },
        }
      );

      if (resultado.ok) {
        const data = await resultado.json();
        setDadosRelatorio(data.results || []);
        setTotalPaginas(Math.ceil(data.count / itensPorPagina));
        setPaginaAtual(pagina);
      } else {
        addNotification('warning', 'Atenção', 'Nenhum dado encontrado para o relatório.');
      }
    } catch (error) {
      console.error('Erro ao carregar relatório:', error);
      addNotification('danger', 'Erro', 'Erro ao carregar relatório de unitizadores.');
    } finally {
      setLoading(false); // Finaliza o carregamento
    }
  };

  return (
    <>
      <FormCad
        fields={[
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
                alert('Selecione primeiro uma empresa!');
                return;
              }
              setShowModalFilial(true);
            },
          },
          // Removido o campo 'uz'
        ]}
        onSubmit={handleSubmit}
        titulo="Cadastro de Uz"
        caminho="Estoque > unitizador"
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: '1fr 1fr', // Divide em duas colunas
            gap: '16px', // Espaçamento entre as colunas
            alignItems: 'start',
          }}
        >
          <div>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>Criados:</h4>
            <div
              style={{
                maxHeight: '150px',
                overflowY: 'auto',
                border: '1px solid #ddd',
                borderRadius: '6px',
                padding: '8px',
                background: '#f9f9f9',
              }}
            >
              <ul style={{ margin: 0, padding: 0, listStyle: 'none' }}>
                {uzCriados.length === 0 && (
                  <li style={{ color: '#888' }}>Nenhum cadastrado</li>
                )}
                {uzCriados.slice(-10).map((num, idx) => (
                  <li key={idx} style={{ marginBottom: '4px' }}>Unitizador: {num}</li>
                ))}
              </ul>
            </div>
          </div>
          <div>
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
            {/* Botões */}
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '10px' }}>
              <BotaoPadrao
                label="Cancelar"
                onClick={() => setForm({ empresa: '', filial: '' })}
                tipo="vermelho"
              />
              <BotaoPadrao
                label="Salvar"
                type="submit"
                onClick={undefined}
                tipo="verde"
              />
            </div>
          </div>
        </div>
      </FormCad>
      {loading && (
        <div className="d-flex justify-content-center" style={{ marginTop: '1rem' }}>
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      )}
      {/* Botão de consulta */}
      <div style={{ marginTop: '1rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
          <BotaoPadrao
            label="Filtrar"
            onClick={carregarRelatorio}
            tipo="verde"
          />
        </div>
      </div>

      {/* Relatório abaixo do cadastro sem usar TabelaGenerica */}
      <div style={{ marginTop: "0.5rem", overflowX: "auto" }}>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            background: "#fff",
            borderRadius: "8px",
            boxShadow: "0 2px 8px #0001",
            overflow: "hidden",
          }}
        >
          <thead>
            <tr style={{ background: "#f5f5f5", textAlign: "left" }}>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Empresa</th>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Filial</th>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Número</th>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Ativo</th>
              {/* Adicione outras colunas conforme necessário */}
            </tr>
          </thead>
          <tbody>
            {dadosRelatorio.length > 0 ? (
              dadosRelatorio.map((item, index) => (
                <tr key={index}>
                  <td style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>{item.empresa}</td>
                  <td style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>{item.filial}</td>
                  <td style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>{item.numero}</td>
                  <td style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>{item.ativo ? 'Sim' : 'Não'}</td>
                  {/* Adicione outras células conforme necessário */}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} style={{ padding: "0.8rem", textAlign: "center" }}>Nenhum dado encontrado.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Navegação de páginas */}
      <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center' }}>
        <nav aria-label="Page navigation example">
          <ul className="pagination">
            {/* "Previous" */}
            <li className={`page-item${paginaAtual === 1 ? " disabled" : ""}`}>
              <button
                className="page-link"
                type="button"
                disabled={paginaAtual === 1}
                onClick={() => carregarRelatorio(Math.max(paginaAtual - 1, 1))}
              >
                Previous
              </button>
            </li>
            {/* Mostra até 5 páginas, ajustando o intervalo conforme necessário */}
            {Array.from({ length: Math.min(5, totalPaginas) }, (_, i) => {
              const startPage = Math.max(1, paginaAtual - 2); // Define o início do intervalo
              const page = startPage + i;
              if (page > totalPaginas) return null; // Não exibe páginas além do total
              return (
                <li
                  key={page}
                  className={`page-item${paginaAtual === page ? " active" : ""}`}
                >
                  <button
                    className="page-link"
                    type="button"
                    onClick={() => carregarRelatorio(page)}
                  >
                    {page}
                  </button>
                </li>
              );
            })}
            {/* "Next" */}
            <li
              className={`page-item${
                paginaAtual === totalPaginas ? " disabled" : ""
              }`}
            >
              <button
                className="page-link"
                type="button"
                disabled={paginaAtual === totalPaginas}
                onClick={() => carregarRelatorio(paginaAtual + 1)}
              >
                Next
              </button>
            </li>
          </ul>
        </nav>
      </div>
    </>
  );
}
