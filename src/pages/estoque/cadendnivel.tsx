"use client";

import { useState } from "react";
import { apiClient } from "@/services/api/apiClient";
import { useUserContext } from "@/contexts/UserContext";
import SelectModal from "@/components/GetApi/ModalGet";
import addNotification from "@/components/Notificacao/notification";
import FormCad, { Field } from "@/components/Form/FormCad";
import BotaoPadrao from "@/components/Button/BotaoPadrao";

export default function CadastroEnderecoNivel() {
  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [form, setForm] = useState({
    empresa: empresaSelecionada || "",
    filial: filialSelecionada || "",
    armazem: "",
    rua: "",
    bloco: "",
    codigo: "",
  });

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [showModalArmazem, setShowModalArmazem] = useState(false);
  const [showModalRua, setShowModalRua] = useState(false);
  const [showModalBloco, setShowModalBloco] = useState(false);

  const [dadosRelatorio, setDadosRelatorio] = useState<any[]>([]);
  const [carregandoRelatorio, setCarregandoRelatorio] = useState(false);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const itensPorPagina = 20;
  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento

  const handleSubmit = async () => {
    if (!form.empresa || !form.filial || !form.armazem || !form.rua || !form.bloco || !form.codigo) {
      addNotification("warning", "Atenção", "Preencha todos os campos obrigatórios.");
      return;
    }

    try {
      const response = await apiClient.post("/endereco-nivel/", form);
      if (response.success) {
        addNotification("success", "Sucesso", "Endereço-Nível cadastrado com sucesso!");
        setForm((prev) => ({
          ...prev,
          armazem: "",
          rua: "",
          bloco: "",
          codigo: "",
        }));
      } else {
        addNotification("danger", "Erro", "Erro ao cadastrar endereço-nível. Verifique os dados e tente novamente.");
      }
    } catch (error) {
      console.error("Erro ao cadastrar endereço-nível:", error);
      addNotification("danger", "Erro", "Erro ao conectar com o servidor.");
    }
  };

  const carregarRelatorio = async (pagina = 1) => {
    if (!form.empresa || !form.filial || !form.armazem || !form.rua || !form.bloco) {
      addNotification("warning", "Atenção", "Preencha os campos obrigatórios para carregar o relatório.");
      return;
    }

    setLoading(true); // Indica que o carregamento começou

    try {
      const offset = (pagina - 1) * itensPorPagina;
      const response = await apiClient.get(
        `/endereco-nivel/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}&rua=${form.rua}&bloco=${form.bloco}&limit=${itensPorPagina}&offset=${offset}`
      );

      if (response.success) {
        setDadosRelatorio(response.data.results || []);
        setTotalPaginas(Math.ceil(response.data.count / itensPorPagina));
        setPaginaAtual(pagina);
      } else {
        setDadosRelatorio([]);
        addNotification("warning", "Erro ao carregar relatório.", "Nenhum dado encontrado.");
      }
    } catch (error) {
      console.error("Erro ao carregar relatório:", error);
      addNotification("danger", "Erro", "Erro ao conectar com o servidor.");
    } finally {
      setLoading(false); // Finaliza o carregamento
    }
  };

  const formatarData = (data: string) => {
    const opcoes = { year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit" } as const;
    return new Date(data).toLocaleString("pt-BR", opcoes);
  };

  const fields: Field[] = [
    {
      name: "empresa",
      label: (
        <>
          <span style={{ fontWeight: "bold" }}>Empresa</span>{" "}
          <span style={{ color: "red" }}>*</span>
        </>
      ),
      value: form.empresa,
      onChange: (e) => setForm((prev) => ({ ...prev, empresa: e.target.value })),
      onSearch: () => setShowModalEmpresa(true),
      placeholder: "Selecione a empresa",
    },
    {
      name: "filial",
      label: (
        <>
          <span style={{ fontWeight: "bold" }}>Filial</span>{" "}
          <span style={{ color: "red" }}>*</span>
        </>
      ),
      value: form.filial,
      onChange: (e) => setForm((prev) => ({ ...prev, filial: e.target.value })),
      onSearch: () => {
        if (!form.empresa) {
          addNotification("warning", "Atenção", "Selecione primeiro uma empresa.");
          return;
        }
        setShowModalFilial(true);
      },
      placeholder: "Selecione a filial",
    },
    {
      name: "armazem",
      label: (
        <>
          <span style={{ fontWeight: "bold" }}>Armazém</span>{" "}
          <span style={{ color: "red" }}>*</span>
        </>
      ),
      value: form.armazem,
      onChange: (e) => setForm((prev) => ({ ...prev, armazem: e.target.value })),
      onSearch: () => setShowModalArmazem(true),
      placeholder: "Selecione o armazém",
    },
    {
      name: "rua",
      label: (
        <>
          <span style={{ fontWeight: "bold" }}>Rua</span>{" "}
          <span style={{ color: "red" }}>*</span>
        </>
      ),
      value: form.rua,
      onChange: (e) => setForm((prev) => ({ ...prev, rua: e.target.value })),
      onSearch: () => setShowModalRua(true),
      placeholder: "Selecione a rua",
    },
    {
      name: "bloco",
      label: (
        <>
          <span style={{ fontWeight: "bold" }}>Bloco</span>{" "}
          <span style={{ color: "red" }}>*</span>
        </>
      ),
      value: form.bloco,
      onChange: (e) => setForm((prev) => ({ ...prev, bloco: e.target.value })),
      onSearch: () => setShowModalBloco(true),
      placeholder: "Selecione o bloco",
    },
    {
      name: "codigo",
      label: (
        <>
          <span style={{ fontWeight: "bold" }}>Código</span>{" "}
          <span style={{ color: "red" }}>*</span>
        </>
      ),
      value: form.codigo,
      onChange: (e) => setForm((prev) => ({ ...prev, codigo: e.target.value })),
      placeholder: "Digite o código",
    },
  ];

  return (
    <div style={{ padding: "1rem" }}>
      <FormCad fields={fields} onSubmit={handleSubmit} titulo="Cadastro de Endereço-Nível">
        {showModalEmpresa && (
          <SelectModal
            title="Selecionar Empresa"
            url="/api/v1/empresa/"
            displayField={(item: any) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(item: any) => {
              setForm((prev) => ({ ...prev, empresa: item.codigo, filial: "", armazem: "", rua: "", bloco: "" }));
              setShowModalEmpresa(false);
            }}
            onClose={() => setShowModalEmpresa(false)}
          />
        )}
        {showModalFilial && (
          <SelectModal
            title="Selecionar Filial"
            url={`/api/v1/filial/?empresa=${form.empresa}`}
            displayField={(item: any) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(item: any) => {
              setForm((prev) => ({ ...prev, filial: item.codigo, armazem: "", rua: "", bloco: "" }));
              setShowModalFilial(false);
            }}
            onClose={() => setShowModalFilial(false)}
          />
        )}
        {showModalArmazem && (
          <SelectModal
            title="Selecionar Armazém"
            url={`http://209.97.151.222:8003/api/v1/armazem/?empresa=${form.empresa}&filial=${form.filial}`}
            displayField={(item: any) => `${item.codigo} - ${item.descricao}`}
            onSelect={(item: any) => {
              setForm((prev) => ({ ...prev, armazem: item.codigo, rua: "", bloco: "" }));
              setShowModalArmazem(false);
            }}
            onClose={() => setShowModalArmazem(false)}
          />
        )}
        {showModalRua && (
          <SelectModal
            title="Selecionar Rua"
            url={`http://209.97.151.222:8003/api/v1/endereco-rua/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}`}
            displayField={(item: any) => `${item.codigo} - ${item.descricao}`}
            onSelect={(item: any) => {
              setForm((prev) => ({ ...prev, rua: item.codigo, bloco: "" }));
              setShowModalRua(false);
            }}
            onClose={() => setShowModalRua(false)}
          />
        )}
        {showModalBloco && (
          <SelectModal
            title="Selecionar Bloco"
            url={`http://209.97.151.222:8003/api/v1/endereco-bloco/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}&rua=${form.rua}`}
            displayField={(item: any) => `${item.codigo} - ${item.descricao}`}
            onSelect={(item: any) => {
              setForm((prev) => ({ ...prev, bloco: item.codigo }));
              setShowModalBloco(false);
            }}
            onClose={() => setShowModalBloco(false)}
          />
        )}
        <div className="d-flex justify-content-end">
          <BotaoPadrao
            type="submit"
            label="Salvar" onClick={undefined}           
            tipo="verde"
            />
        </div>
      </FormCad>

      {loading && (
        <div className="d-flex justify-content-center" style={{ marginTop: '1rem' }}>
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      )}
      {/* Botão de Filtrar para o relatório */}
      <div style={{ marginTop: "2rem", marginBottom: "1rem", display: "flex", gap: "1rem", alignItems: "center" }}>
        <BotaoPadrao
          label="Filtrar"
          type="button"
          onClick={() => carregarRelatorio()}
        />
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
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Armazém</th>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Rua</th>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Código</th>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Ativo</th>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Data de Criação</th>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Última Atualização</th>
            </tr>
          </thead>
          <tbody>
            {carregandoRelatorio ? (
              <tr>
                <td colSpan={8} style={{ padding: "0.8rem", textAlign: "center" }}>
                  Carregando...
                </td>
              </tr>
            ) : dadosRelatorio.length > 0 ? (
              dadosRelatorio.map((item, index) => (
                <tr key={index} style={{ borderBottom: "1px solid #ddd" }}>
                  <td style={{ padding: "0.8rem" }}>{item.empresa}</td>
                  <td style={{ padding: "0.8rem" }}>{item.filial}</td>
                  <td style={{ padding: "0.8rem" }}>{item.armazem}</td>
                  <td style={{ padding: "0.8rem" }}>{item.rua}</td>
                  <td style={{ padding: "0.8rem" }}>{item.codigo}</td>
                  <td style={{ padding: "0.8rem" }}>{item.ativo ? "Sim" : "Não"}</td>
                  <td style={{ padding: "0.8rem" }}>{formatarData(item.data_insert)}</td>
                  <td style={{ padding: "0.8rem" }}>{formatarData(item.data_update)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} style={{ padding: "0.8rem", textAlign: "center" }}>
                  Nenhum dado encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Navegação de páginas */}
      <div style={{ marginTop: "1rem", display: "flex", justifyContent: "center" }}>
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
    </div>
  );
}
