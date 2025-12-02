"use client";

import { useState, useEffect } from "react";
import { apiClient } from "@/services/api/apiClient";
import { useUserContext } from "@/contexts/UserContext";
import SelectModal from "@/components/GetApi/ModalGet";
import addNotification from "@/components/Notificacao/notification";
import FormCad from "@/components/Form/FormCad";
import BotaoPadrao from "@/components/Button/BotaoPadrao";

export default function CadastroRua() {
  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [form, setForm] = useState({
    empresa: empresaSelecionada || "",
    filial: filialSelecionada || "",
    codigo: "",
    armazem: "",
    ativo: true,
  });

  const [dadosRelatorio, setDadosRelatorio] = useState<any[]>([]);
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [showModalArmazem, setShowModalArmazem] = useState(false);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento
  const itensPorPagina = 20;

  const handleSubmit = async () => {
    if (!form.empresa || !form.filial || !form.codigo || !form.armazem) {
      addNotification("warning", "Atenção", "Preencha todos os campos obrigatórios.");
      return;
    }

    try {
      const response = await apiClient.post("/endereco-rua/", form);
      if (response.success) {
        addNotification("success", "Sucesso", "Rua cadastrada com sucesso!");
        setForm((prev) => ({
          ...prev,
          codigo: "",
          armazem: "",
        }));
        carregarRelatorio(); // Atualiza o relatório após o cadastro
      } else {
        addNotification("danger", "Erro", "Erro ao cadastrar rua. Verifique os dados e tente novamente.");
      }
    } catch (error) {
      console.error("Erro ao cadastrar rua:", error);
      addNotification("danger", "Erro", "Erro ao conectar com o servidor.");
    }
  };

  const carregarRelatorio = async (pagina = 1) => {
    if (!form.empresa || !form.filial || !form.armazem) {
      addNotification("warning", "Atenção", "Preencha os campos de empresa, filial e armazém para carregar o relatório.");
      return;
    }

    setLoading(true); // Indica que o carregamento começou

    try {
      const offset = (pagina - 1) * itensPorPagina;
      const response = await apiClient.get(
        `/endereco-rua/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}&limit=${itensPorPagina}&offset=${offset}`
      );
      if (response.success) {
        setDadosRelatorio(response.data.results || []);
        setTotalPaginas(Math.ceil(response.data.count / itensPorPagina));
        setPaginaAtual(pagina);
      } else {
        setDadosRelatorio([]);
        addNotification("warning", "Atenção", "Erro ao carregar o relatório.");
      }
    } catch (error) {
      console.error("Erro ao carregar relatório:", error);
      addNotification("danger", "Erro", "Erro ao conectar com o servidor.");
    } finally {
      setLoading(false); // Finaliza o carregamento
    }
  };

  const fields = [
    {
      name: "empresa",
      label: "Empresa *",
      value: form.empresa,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        setForm((prev) => ({ ...prev, empresa: e.target.value })),
      onSearch: () => setShowModalEmpresa(true),
      placeholder: "Selecione a empresa",
    },
    {
      name: "filial",
      label: "Filial *",
      value: form.filial,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        setForm((prev) => ({ ...prev, filial: e.target.value })),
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
      label: "Armazém *",
      value: form.armazem,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        setForm((prev) => ({ ...prev, armazem: e.target.value })),
      onSearch: () => setShowModalArmazem(true),
      placeholder: "Selecione o armazém",
    },
    {
      name: "codigo",
      label: "Código *",
      value: form.codigo,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        setForm((prev) => ({ ...prev, codigo: e.target.value })),
      placeholder: "Digite o código",
    },
    {
      name: "ativo",
      label: "Ativo *",
      value: form.ativo,
      onChange: (e: React.ChangeEvent<HTMLInputElement>) =>
        setForm((prev) => ({ ...prev, ativo: e.target.checked })),
      type: "checkbox",
    },
  ];

  return (
    <div style={{ padding: "1rem" }}>
      <FormCad fields={fields} onSubmit={handleSubmit} titulo="Cadastro de Rua">
        {showModalEmpresa && (
          <SelectModal
            title="Selecionar Empresa"
            url="http://209.97.151.222:8003/api/v1/empresa/"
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
            url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${form.empresa}`}
            displayField={(item: any) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(item: any) => {
              setForm((prev) => ({ ...prev, filial: item.codigo }));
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
              setForm((prev) => ({ ...prev, armazem: item.codigo }));
              setShowModalArmazem(false);
            }}
            onClose={() => setShowModalArmazem(false)}
          />
        )}
      </FormCad>
      {loading && (
        <div className="d-flex justify-content-center" style={{ marginTop: '1rem' }}>
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      )}
      <div style={{ marginTop: "2rem", marginBottom: "1rem", display: "flex", gap: "1rem", alignItems: "center" }}>
        <BotaoPadrao
          label="Filtrar"
          type="button"
          onClick={carregarRelatorio}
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
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Código</th>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Armazém</th>
            </tr>
          </thead>
          <tbody>
            {dadosRelatorio.length > 0 ? (
              dadosRelatorio.map((item, index) => (
                <tr key={index} style={{ borderBottom: "1px solid #ddd" }}>
                  <td style={{ padding: "0.8rem" }}>{item.empresa}</td>
                  <td style={{ padding: "0.8rem" }}>{item.filial}</td>
                  <td style={{ padding: "0.8rem" }}>{item.codigo}</td>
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
      {/* Navegação de páginas */}
      <div style={{ marginTop: '1rem', display: 'flex', justifyContent: 'center' }}>
        <nav aria-label="Page navigation example">
          <ul className="pagination">
            {/* "Previous" visível até a primeira página */}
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
            {/* Mostra apenas as primeiras 5 páginas */}
            {Array.from({ length: Math.min(5, totalPaginas) }, (_, i) => {
              const page = i + 1;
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
            {/* "Next" para navegar após a última página */}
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
