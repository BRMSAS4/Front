"use client";

import { useState } from "react";
import { useUserContext } from "@/contexts/UserContext";
import FormCad, { Field } from "@/components/Form/FormCad";
import { addNotification } from "@/components/Notificacao/notification";
import { apiClient } from "@/services/api/apiClient";
import BotaoPadrao from "@/components/Button/BotaoPadrao";
import SelectModal from "@/components/GetApi/ModalGet";

export default function CadPalete() {
  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [form, setForm] = useState({
    empresa: empresaSelecionada || "",
    filial: filialSelecionada || "",
  });

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const [dadosRelatorio, setDadosRelatorio] = useState<any[]>([]);
  const [carregandoRelatorio, setCarregandoRelatorio] = useState(false);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const itensPorPagina = 20;

  const consultarRelatorio = async (pagina = 1) => {
    setCarregandoRelatorio(true); // Indica que o carregamento começou

    try {
      const offset = (pagina - 1) * itensPorPagina;
      const url = `/pallet-separacao/?empresa=${form.empresa}&filial=${form.filial}&limit=${itensPorPagina}&offset=${offset}`;
      const response = await apiClient.get(url);

      if (response?.data?.results) {
        setDadosRelatorio(response.data.results);
        setTotalPaginas(Math.ceil(response.data.count / itensPorPagina));
        setPaginaAtual(pagina);
      } else {
        setDadosRelatorio([]);
        addNotification("warning", "Erro ao consultar relatório.", "Nenhum dado encontrado.");
      }
    } catch (error) {
      console.error("Erro ao consultar relatório:", error);
      addNotification("danger", "Erro ao consultar relatório.", "Verifique os filtros e tente novamente.");
    } finally {
      setCarregandoRelatorio(false); // Finaliza o carregamento
    }
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!form.empresa || !form.filial) {
      addNotification("warning", "Atenção", "Preencha os campos obrigatórios.");
      return;
    }

    try {
      const response = await apiClient.post("/pallet-separacao/", form);
      if (response?.success) {
        addNotification("success", "Palete cadastrado com sucesso!", "");
        consultarRelatorio(); // Atualiza o relatório após o cadastro
      } else {
        addNotification("warning", "Erro ao cadastrar palete", "Verifique os dados e tente novamente.");
      }
    } catch (error) {
      console.error("Erro ao cadastrar palete:", error);
      addNotification("danger", "Erro ao conectar com o servidor.", "Verifique o console para mais detalhes.");
    }
  };

  const fields: Field[] = [
    {
      name: "empresa",
      label: "Empresa",
      value: form.empresa,
      onChange: (e) => setForm((prev) => ({ ...prev, empresa: e.target.value })),
      onSearch: () => setShowModalEmpresa(true),
      placeholder: "Selecione a empresa",
    },
    {
      name: "filial",
      label: "Filial",
      value: form.filial,
      onChange: (e) => setForm((prev) => ({ ...prev, filial: e.target.value })),
      onSearch: () => setShowModalFilial(true),
      placeholder: "Selecione a filial",
    },
  ];

  return (
    <div style={{ padding: "1rem" }}>
      <FormCad fields={fields} onSubmit={handleSubmit} titulo="Cadastro de Palete">
        {showModalEmpresa && (
          <SelectModal
            title="Selecionar Empresa"
            url="/api/v1/empresa/"
            displayField={(item: any) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(item: any) => {
              setForm((prev) => ({ ...prev, empresa: item.codigo, filial: "" }));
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
              setForm((prev) => ({ ...prev, filial: item.codigo }));
              setShowModalFilial(false);
            }}
            onClose={() => setShowModalFilial(false)}
          />
        )}
        <div className="d-flex justify-content-end">
          <BotaoPadrao
            type="submit"
            label="Salvar" onClick={undefined}   
            tipo='verde'       />
        </div>
      </FormCad>

      {carregandoRelatorio && (
        <div className="d-flex justify-content-center" style={{ marginTop: '1rem' }}>
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      )}
      {/* Botão de Filtrar */}
      <div style={{ marginTop: "1rem", display: "flex" }}>
        <div
          style={{
            minWidth: "90px",
            height: "32px",
            fontSize: "0.95rem",
            padding: "0 12px",
            borderRadius: "6px",
            display: "inline-block",
          }}
        >
          <BotaoPadrao
            label="Filtrar"
            onClick={() => consultarRelatorio(1)} // Consulta o relatório na primeira página
          />
        </div>
      </div>

      {/* Adiciona um espaço entre o botão Filtrar e o resultado do relatório */}
      <div style={{ marginTop: "1.5rem" }}>
        {/* Relatório abaixo do cadastro */}
        <div style={{ marginTop: "0.5rem", overflowX: "auto" }}>
          <table
            style={{
              width: "100%",
              borderCollapse: "collapse",
              background: "#fff",
              borderRadius: "8px",
              boxShadow: "0 2px 8px #0001",
            }}
          >
            <thead>
              <tr style={{ background: "#f5f5f5", textAlign: "left" }}>
                <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Empresa</th>
                <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Filial</th>
                <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Número</th>
                <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Ativo</th>
              </tr>
            </thead>
            <tbody>
              {carregandoRelatorio ? (
                <tr>
                  <td colSpan={4} style={{ padding: "0.8rem", textAlign: "center" }}>
                    Carregando...
                  </td>
                </tr>
              ) : dadosRelatorio.length > 0 ? (
                [...dadosRelatorio]
                  .sort((a, b) => a.numero - b.numero) // Ordena pelo campo "numero" do menor para o maior
                  .map((item, index) => (
                    <tr key={index} style={{ borderBottom: "1px solid #ddd" }}>
                      <td style={{ padding: "0.8rem" }}>{item.empresa}</td>
                      <td style={{ padding: "0.8rem" }}>{item.filial}</td>
                      <td style={{ padding: "0.8rem" }}>{item.numero}</td>
                      <td style={{ padding: "0.8rem" }}>{item.ativo ? "Sim" : "Não"}</td>
                    </tr>
                  ))
              ) : (
                <tr>
                  <td colSpan={4} style={{ padding: "0.8rem", textAlign: "center" }}>
                    Nenhum dado encontrado.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Navegação de páginas */}
      <div style={{ marginTop: "1rem", display: "flex", justifyContent: "center" }}>
        <nav aria-label="Page navigation example">
          <ul className="pagination">
            <li className={`page-item${paginaAtual === 1 ? " disabled" : ""}`}>
              <button
                className="page-link"
                type="button"
                disabled={paginaAtual === 1}
                onClick={() => consultarRelatorio(Math.max(paginaAtual - 1, 1))}
              >
                Previous
              </button>
            </li>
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
                    onClick={() => consultarRelatorio(page)}
                  >
                    {page}
                  </button>
                </li>
              );
            })}
            <li
              className={`page-item${paginaAtual === totalPaginas ? " disabled" : ""}`}
            >
              <button
                className="page-link"
                type="button"
                disabled={paginaAtual === totalPaginas}
                onClick={() => consultarRelatorio(paginaAtual + 1)}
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
