"use client";

import { useState } from "react";
import { apiClient } from "@/services/api/apiClient";
import { useUserContext } from "@/contexts/UserContext";
import FormCad, { Field } from "@/components/Form/FormCad";
import { addNotification } from "@/components/Notificacao/notification";

import BotaoPadrao from "@/components/Button/BotaoPadrao";
import SelectModal from "@/components/GetApi/ModalGet";

interface empresa {
  id: number;
  codigo: string;
  nome_fantasia: string;
}

interface filial {
  id: number;
  codigo: string;
  nome_fantasia: string;
}
export default function CadastroBloco() {
  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [form, setForm] = useState({
    empresa: empresaSelecionada || "",
    filial: filialSelecionada || "",
    armazem: "",
    rua: "",
    codigo: "",
  });

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [showModalArmazem, setShowModalArmazem] = useState(false);
  const [showModalRua, setShowModalRua] = useState(false);
  const [dadosRelatorio, setDadosRelatorio] = useState<any[]>([]);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento
  const itensPorPagina = 20;

  const consultarRelatorio = async (pagina = 1) => {
    if (!form.empresa.trim() || !form.filial.trim() || !form.armazem.trim() || !form.rua.trim()) {
      addNotification("warning", "Atenção", "Preencha todos os campos obrigatórios com exceção do código para filtrar o relatório.");
      return;
    }
    setLoading(true); // Indica que o carregamento começou

    try {
      const offset = (pagina - 1) * itensPorPagina;
      const url = `/endereco-bloco/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}&rua=${form.rua}&limit=${itensPorPagina}&offset=${offset}`;
      //("Consultando relatório com URL:", url); // Adicionado para depuração

      const response = await apiClient.get(url);

      if (response?.data?.results && response.data.results.length > 0) {
        setDadosRelatorio(response.data.results);
        setTotalPaginas(Math.ceil(response.data.count / itensPorPagina));
        setPaginaAtual(pagina);
        //("Dados recebidos:", response.data.results); // Adicionado para depuração
      } else {
        setDadosRelatorio([]);
        addNotification("warning", "Nenhum dado encontrado.", "Verifique os filtros e tente novamente.");
      }
    } catch (error) {
      console.error("Erro ao consultar relatório:", error); // Adicionado para depuração
      setDadosRelatorio([]);
      addNotification("danger", "Erro ao consultar relatório.", "Verifique os filtros e tente novamente.");
    } finally {
      setLoading(false); // Finaliza o carregamento
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.empresa || !form.filial || !form.armazem || !form.rua || !form.codigo) {
      addNotification("warning", "Atenção", "Preencha todos os campos obrigatórios.");
      return;
    }

    try {
      const response = await apiClient.post("/bloco/", form);
      if (response?.success) {
        addNotification("success", "Bloco cadastrado com sucesso!", "");
        setForm({ empresa: empresaSelecionada, filial: filialSelecionada, armazem: "", rua: "", codigo: "" });
        consultarRelatorio(); // Atualiza o relatório após o cadastro
      } else {
        addNotification("warning", "Erro ao cadastrar bloco", "Verifique os dados e tente novamente.");
      }
    } catch (error) {
      addNotification("danger", "Erro ao enviar os dados", "Verifique o console para mais detalhes.");
    }
  };

  const formatarData = (data: string) => {
    const opcoes = { year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit' } as const;
    return new Date(data).toLocaleString('pt-BR', opcoes);
  };

  const fields: Field[] = [
    {
      name: "empresa",
      label: (
        <>
          <span style={{ fontWeight: "bold", color: "#000" }}>Empresa</span>{" "}
          <span style={{ color: "red" }}>*</span>
        </>
      ),
      value: form.empresa,
      onChange: (e) => setForm((prev) => ({ ...prev, empresa: e.target.value })),
      onSearch: () => setShowModalEmpresa(true),
    },
    {
      name: "filial",
      label: (
        <>
          <span style={{ fontWeight: "bold", color: "#000" }}>Filial</span>{" "}
          <span style={{ color: "red" }}>*</span>
        </>
      ),
      value: form.filial,
      onChange: (e) => setForm((prev) => ({ ...prev, filial: e.target.value })),
      onSearch: () => setShowModalFilial(true),
    },
    {
      name: "armazem",
      label: (
        <>
          <span style={{ fontWeight: "bold", color: "#000" }}>Armazém</span>{" "}
          <span style={{ color: "red" }}>*</span>
        </>
      ),
      value: form.armazem,
      onChange: (e) => setForm((prev) => ({ ...prev, armazem: e.target.value })),
      onSearch: () => setShowModalArmazem(true),
    },
    
    {
      name: "rua",
      label: (
        <>
          <span style={{ fontWeight: "bold", color: "#000" }}>Rua</span>{" "}
          <span style={{ color: "red" }}>*</span>
        </>
      ),
      value: form.rua,
      onChange: (e) => setForm((prev) => ({ ...prev, rua: e.target.value })),
      onSearch: () => setShowModalRua(true),
    },
    {
      name: "codigo",
      label: (
        <>
          <span style={{ fontWeight: "bold", color: "#000" }}>Código</span>{" "}
          <span style={{ color: "red" }}>*</span>
        </>
      ),
      value: form.codigo,
      onChange: (e) => setForm((prev) => ({ ...prev, codigo: e.target.value })),
    },
  ];

  return (
    <>
      <FormCad
        fields={fields}
        onSubmit={handleSubmit}
        titulo="Cadastro de Bloco"
        caminho="Estoque > Bloco"
      >
        <div className="d-flex justify-content-end">
          <BotaoPadrao label="Salvar" tipo="verde" onClick={undefined} />
        </div>
      </FormCad>
      {/* Loading spinner */}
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
          onClick={() => consultarRelatorio()}
        />
      </div>

      {/* Relatório abaixo do cadastro */}
      <div style={{ marginTop: "2rem", overflowX: "auto" }}>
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
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Armazém</th>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Rua</th>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Código</th>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Data</th>
            </tr>
          </thead>
          <tbody>
            {dadosRelatorio.length > 0 ? (
              dadosRelatorio.map((item, index) => (
                <tr key={index} style={{ borderBottom: "1px solid #ddd" }}>
                  <td style={{ padding: "0.8rem" }}>{item.empresa}</td>
                  <td style={{ padding: "0.8rem" }}>{item.filial}</td>
                  <td style={{ padding: "0.8rem" }}>{item.armazem}</td>
                  <td style={{ padding: "0.8rem" }}>{item.rua}</td>
                  <td style={{ padding: "0.8rem" }}>{item.codigo}</td>
                  <td style={{ padding: "0.8rem" }}>{formatarData(item.data_insert)}</td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} style={{ padding: "0.8rem", textAlign: "center" }}>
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
            {/* "Previous" */}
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
                    onClick={() => consultarRelatorio(page)}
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
                onClick={() => consultarRelatorio(paginaAtual + 1)}
              >
                Next
              </button>
            </li>
          </ul>
        </nav>
      </div>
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
    </>
  );
}
