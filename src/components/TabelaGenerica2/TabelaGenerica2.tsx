/// <reference types="react" />
import { apiClient } from "@/services/api/apiClient";
import React, { useState } from "react";
import { FaEdit, FaTrash } from "react-icons/fa";
import * as XLSX from "xlsx";

export interface Coluna {
  chave: string;
  titulo: string;
}

export interface CampoExtraEdicao {
  chave: string;
  titulo: string;
  render?: (valor: any, onChange: (valor: any) => void) => JSX.Element;
}

export interface TabelaGenericaProps {
  colunas: Coluna[];
  dados: any[];
  onEditar: (item: any) => void;
  onDeletar: (item: any) => void;
  camposNaoEditaveis?: string[];
  desativarEdicao?: boolean;
  desativarExclusao?: boolean;
  camposExtrasEdicao?: CampoExtraEdicao[];
  renderCampo?: (coluna: Coluna, valor: any, item?: any) => JSX.Element | string;
  legendaTipos?: { tipo: string; cor: string; texto: string; tituloModal: string }[];
  onEnviarDados?: (dados: { ordem_separacao_codigo: string; empresa: string; filial: string }) => void;
  linhaStyle?: React.CSSProperties;
}

const TabelaGenerica2: React.FC<TabelaGenericaProps & { botaoRelatorio?: JSX.Element }> = ({
  colunas,
  dados,
  onEditar,
  onDeletar,
  camposNaoEditaveis = [],
  desativarEdicao = false,
  desativarExclusao = false,
  camposExtrasEdicao = [],
  renderCampo,
  legendaTipos = [],
  botaoRelatorio,
  onEnviarDados,
}) => {
  const [itemEditando, setItemEditando] = useState<any | null>(null);
  const [formEdit, setFormEdit] = useState<any>({});
  const [kardexData, setKardexData] = useState<any[]>([]);
  const [loadingKardex, setLoadingKardex] = useState(false);
  const [mostrarRelatorio, setMostrarRelatorio] = useState(false);
  const [filtroNumero, setFiltroNumero] = useState("");

  const abrirModalEdicao = async (item: any) => {
    setItemEditando(item);
    setFormEdit({ ...item });
    setKardexData([]);

    //console.log("Item selecionado para edição:", item);
    console.log("Item selecionado para edição:", item.ordem_separacao_codigo, item.empresa_codigo, item.filial_codigo);
    if (onEnviarDados && item.ordem_separacao_codigo && item.empresa_codigo && item.filial_codigo) {
      const dados = {
        ordem_separacao_codigo: item.ordem_separacao_codigo,
        empresa: item.empresa_codigo, // Adicionando empresa
        filial: item.filial_codigo,   // Adicionando filial
      };

      onEnviarDados(dados);
    }
  };

  console.log("Item editando:", dados);

  const fecharModalEdicao = () => {
    setItemEditando(null);
    setFormEdit({});
    setKardexData([]);
  };

  const handleChangeEdit = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormEdit((prev: any) => ({ ...prev, [name]: value }));
  };

  const salvarEdicao = () => {
    onEditar(formEdit);
    fecharModalEdicao();
  };

  const gerarRelatorio = async () => {
    if (!onEnviarDados) {
      alert("As informações necessárias para gerar o relatório não foram fornecidas.");
      return;
    }

    const dados = {
      ordem_separacao_codigo: itemEditando?.ordem_separacao_codigo,
      empresa: itemEditando?.empresa_codigo,
      filial: itemEditando?.filial_codigo,
    };

    console.log("Dados para gerar relatório:", dados);

    try {
      setLoadingKardex(true);

      const kardexEndpoint = `/relatorio_estoque/kardex/?empresa=${dados.empresa}&filial=${dados.filial}&os=${dados.ordem_separacao_codigo}`;
      const response = await apiClient.get(kardexEndpoint);
      console.log("Resposta do relatório:", response);
      if (response.data) {
        setKardexData(response.data); // Atualiza os dados do relatório com os resultados retornados
        alert("Relatório gerado com sucesso!");
      } else {
        alert("Erro ao gerar o relatório: Nenhum dado encontrado.");
      }
    } catch (error) {
      console.error("Erro ao gerar o relatório:", error);
      alert("Erro inesperado ao gerar o relatório.");
    } finally {
      setLoadingKardex(false);
    }
  };

  const exportarParaExcel = () => {
    if (!kardexData || kardexData.length === 0) {
      alert("Nenhum dado disponível para exportar.");
      return;
    }

    const worksheet = XLSX.utils.json_to_sheet(kardexData);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Relatório");

    XLSX.writeFile(workbook, "relatorio.xlsx");
  };

  const getCorPorTipo = (tipo: string) => {
    return legendaTipos.find((legenda) => legenda.tipo === tipo)?.cor || "#fff";
  };

  const linhaStyleComCor = (item: any) => {
    return {
      ...linhaStyle,
      backgroundColor: getCorPorTipo(item.tipo),
    };
  };

  const thStyle = {
    border: "1px solid #ccc",
    padding: "6px 8px",
    background: "#f1f1f1",
    textAlign: "left" as const,
  };

  const tdStyle = {
    border: "1px solid #ccc",
    padding: "6px 8px",
  };

  const buttonStyle = {
    padding: "4px 8px",
    fontSize: "0.85rem",
    borderRadius: "4px",
    cursor: "pointer",
    border: "none",
    marginRight: "8px", // Espaçamento lateral entre os botões
    marginTop: "8px", // Espaçamento acima do botão
  };

  const primaryButtonStyle = {
    ...buttonStyle,
    background: "#1976d2",
    color: "#fff",
  };

  const dangerButtonStyle = {
    ...buttonStyle,
    background: "#df1818",
    color: "#fff",
  };

  const successButtonStyle = {
    ...buttonStyle,
    background: "#2e7d32",
    color: "#fff",
  };

  const containerStyle = {
    display: "flex",
    flexDirection: "column" as const,
    gap: "16px",
  };

  const buttonContainerStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
  };

  const relatorioContainerStyle = {
    marginBottom: "16px",
    padding: "16px",
    background: "#f4f6f8",
    borderRadius: "8px",
    boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
    minHeight: "100px", // Espaço reservado para o relatório
    overflow: "hidden",
    transition: "max-height 0.3s ease",
    maxHeight: "0", // Oculto por padrão
  };

  const relatorioContainerVisibleStyle = {
    ...relatorioContainerStyle,
    maxHeight: "500px", // Exibe o relatório com altura máxima
    overflowY: "auto" as "auto", // Corrige o tipo para evitar erro de tipo
  };

  const tableContainerStyle = {
    display: "flex",
    flexDirection: "column" as const,
    gap: "8px",
    alignItems: "flex-start",
  };

  const relatorioHeaderStyle = {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    cursor: "pointer",
    userSelect: "none" as "none", // Corrigido o tipo para evitar erro
    paddingBottom: "8px",
    borderBottom: "1px solid #ddd",
    marginBottom: "8px",
  };

  const relatorioContentStyle = {
    fontSize: "0.9rem",
    color: "#333",
    lineHeight: "1.5",
  };

  const relatorioToggleIconStyle = {
    fontSize: "1.2rem",
    fontWeight: "bold",
    color: "#1976d2",
  };

  const kardexTableStyle = {
    //width: "80%",
    //transform: "scale(0.9)",
    //borderCollapse: "collapse" as const,
    //fontSize: "0.9rem",
    //marginTop: "16px",
    //background: "#fff",
    //borderRadius: "8px",
    //boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
  };

  const kardexThStyle = {
    border: "1px solid #ddd",
    padding: "8px",
    background: "#f4f6f8",
    fontWeight: "bold",
    textAlign: "left" as const,
  };

  const kardexTdStyle = {
    border: "1px solid #ddd",
    padding: "8px",
    textAlign: "left" as const,
  };

  const kardexEmptyStyle = {
    textAlign: "center" as const,
    padding: "16px",
    color: "#666",
    fontStyle: "italic",
  };

  const relatorioManualContainerStyle = {
    marginTop: "16px",
    padding: "16px",
    background: "#f9f9f9",
    borderRadius: "8px",
    boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
  };

  const relatorioManualTableStyle = {
    width: "100%",
    borderCollapse: "collapse" as const,
    fontSize: "0.9rem",
    marginTop: "16px",
    background: "#fff",
    borderRadius: "8px",
    boxShadow: "0 4px 8px rgba(0, 0, 0, 0.1)",
  };

  const relatorioManualThStyle = {
    border: "1px solid #ddd",
    padding: "8px",
    background: "#f4f6f8",
    fontWeight: "bold",
    textAlign: "left" as const,
  };

  const relatorioManualTdStyle = {
    border: "1px solid #ddd",
    padding: "8px",
    textAlign: "left" as const,
  };

  const relatorioManualEmptyStyle = {
    textAlign: "center" as const,
    padding: "16px",
    color: "#666",
    fontStyle: "italic",
  };

  const modalButtonContainerStyle = {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    marginTop: "16px",
    borderTop: "1px solid #ddd",
    paddingTop: "16px",
  };

  const linhaStyle: React.CSSProperties = {
    border: "1px solid #ccc",
    padding: "6px 8px",
  };

  const formatarData = (data: string) => {
    const [dia, mes, ano] = data.split(" ")[0].split("-");
    return `${dia}/${mes}/${ano}`;
  };

  const renderRelatorio = () => {
    if (!kardexData || kardexData.length === 0) {
      return <p style={{ textAlign: "center", color: "#666" }}>Nenhum dado encontrado no relatório.</p>;
    }

    return (
      <table style={{ width: "30%", borderCollapse: "collapse", marginTop: "15px" }}>
        <thead>
          <tr>
            <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Número</th>
            <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Endereço</th>
            <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Tipo Endereço</th>
            <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Movimentação</th>
            <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Quantidade</th>
            <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Descrição do Produto</th>
            <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Código do Produto</th>
            <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Código de Barras</th>
            <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>OS</th>
            <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Data de Inserção</th>
            <th style={{ border: "1px solid #ddd", padding: "8px", background: "#f4f6f8" }}>Data de Atualização</th>
          </tr>
        </thead>
        <tbody>
          {kardexData.map((item, idx) => (
            <tr key={idx}>
              <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.numero}</td>
              <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.endereco}</td>
              <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.tipo_endereco}</td>
              <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.movimentacao}</td>
              <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.quantidade}</td>
              <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.produto_descricao}</td>
              <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.produto_codigo}</td>
              <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.produto_codigo_barras}</td>
              <td style={{ border: "1px solid #ddd", padding: "8px" }}>{item.os}</td>
              <td style={{ border: "1px solid #ddd", padding: "8px" }}>{formatarData(item.data_insert)}</td>
              <td style={{ border: "1px solid #ddd", padding: "8px" }}>{formatarData(item.data_update)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    );
  };

  const atualizarKardex = async () => {
    try {
      const response = await apiClient.get('/sua-rota-da-api'); // Substitua pela rota correta da API
      if (response.data) {
        setKardexData(response.data); // Atualiza o estado com os dados retornados pela API
        alert("Dados atualizados com sucesso!");
      } else {
        alert("Nenhum dado encontrado na API.");
      }
    } catch (error) {
      console.error("Erro ao atualizar os dados do Kardex:", error);
      alert("Erro ao buscar os dados da API.");
    }
  };

  const filtrarPorNumero = () => {
    const dadosFiltrados = kardexData.filter((item) =>
      item.numero.toString().includes(filtroNumero)
    );
    setKardexData(dadosFiltrados);
  };

  return (
    <div style={containerStyle}>
      <div style={buttonContainerStyle}>
        {botaoRelatorio && (
          <button
            onClick={() => setMostrarRelatorio(!mostrarRelatorio)}
            style={primaryButtonStyle}
          >
            {mostrarRelatorio ? "Minimizar Relatório" : "Exibir Relatório"}
          </button>
        )}

       </div>
     
      <div style={tableContainerStyle}>
        <table style={{ width: "100%", borderCollapse: "collapse" }}>
          <thead>
            <tr>
              {colunas.map((col) => (
                <th key={col.chave} style={thStyle}>
                  {col.titulo}
                </th>
              ))}
              <th style={thStyle}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {dados.map((item, idx) => (
              <tr key={idx}>
                {colunas.map((col) => (
                  <td key={col.chave} style={tdStyle}>
                    {renderCampo
                      ? renderCampo(col, item[col.chave], item)
                      : item[col.chave]}
                  </td>
                ))}
                <td style={{ ...tdStyle, textAlign: "center" }}>
                  {!desativarEdicao && (
                    <button
                      onClick={() => abrirModalEdicao(item)}
                      style={{
                        marginRight: "8px",
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                      }}
                    >
                      <FaEdit color="#1976d2" />
                    </button>
                  )}
                  {!desativarExclusao && (
                    <button
                      onClick={() => onDeletar(item)}
                      style={{
                        background: "none",
                        border: "none",
                        cursor: "pointer",
                      }}
                    >
                      <FaTrash color="#d32f2f" />
                    </button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {itemEditando && (
        <div
          style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100vw",
            height: "100vh",
            background: "rgba(0,0,0,0.3)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            zIndex: 9999,
          }}
        >
          <div
            style={{
              background: "#fff",
              padding: 24,
              borderRadius: 8,
              minWidth: 240,
              maxWidth: "90vw",
              border: itemEditando.tipo
                ? `2px solid ${
                    legendaTipos.find((l) => l.tipo === itemEditando.tipo)?.cor || "#ccc"
                  }`
                : "1px solid #ccc",
              maxHeight: "90vh",
              overflowY: "auto",
            }}
          >
            <h2 style={{ marginBottom: 16 }}>Editar Registro</h2>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 24 }}>
              {colunas.map((col) => (
                <div
                  key={col.chave}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    minWidth: 180,
                  }}
                >
                  <label style={{ fontWeight: 500, marginBottom: 6 }}>
                    {col.titulo}:
                  </label>
                  <input
                    name={col.chave}
                    value={formEdit[col.chave] ?? ""}
                    onChange={handleChangeEdit}
                    disabled={camposNaoEditaveis.includes(col.chave)}
                    style={{
                      width: "100%",
                      padding: 6,
                      border: "1px solid #ccc",
                      borderRadius: 4,
                      background: camposNaoEditaveis.includes(col.chave)
                        ? "#f5f5f5"
                        : "#fff",
                    }}
                  />
                </div>
              ))}
              {camposExtrasEdicao.map((extra) => (
                <div
                  key={extra.chave}
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "flex-start",
                    minWidth: 180,
                  }}
                >
                  <label style={{ fontWeight: 500, marginBottom: 6 }}>
                    {extra.titulo}:
                  </label>
                  {extra.render ? (
                    extra.render(formEdit[extra.chave], (v: any) =>
                      setFormEdit((prev: any) => ({
                        ...prev,
                        [extra.chave]: v,
                      }))
                    )
                  ) : (
                    <input
                      name={extra.chave}
                      value={formEdit[extra.chave] ?? ""}
                      onChange={(e) =>
                        setFormEdit((prev: any) => ({
                          ...prev,
                          [extra.chave]: e.target.value,
                        }))
                      }
                      style={{
                        width: "100%",
                        padding: 6,
                        border: "1px solid #ccc",
                        borderRadius: 4,
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
            
            <button
                onClick={salvarEdicao}
                style={primaryButtonStyle}
              >
                Salvar
              </button>
              <button
                onClick={fecharModalEdicao}
                style={dangerButtonStyle}
              >
                Cancelar
              </button>
              <button
                onClick={gerarRelatorio}
                style={primaryButtonStyle}
              >
                Gerar Relatório
              </button>
              <button
                onClick={exportarParaExcel}
                style={primaryButtonStyle}
              >
                Exportar Excel
              </button>
            <div style={{ display: "flex", alignItems: "center", gap: "12px", marginBottom: 24, marginTop: 16 }}>

                   {mostrarRelatorio && (
        <div style={relatorioContainerVisibleStyle}>
          <div style={relatorioHeaderStyle} onClick={() => setMostrarRelatorio(false)}>
            <h3 style={{ margin: 0, fontSize: "1.1rem" }}>Relatório de Estoque</h3>
            <span style={relatorioToggleIconStyle}>−</span>
          </div>
          <div style={relatorioContentStyle}>
            {renderRelatorio()}
          </div>
        </div>
      )}

      <div style={relatorioManualContainerStyle}>
        {/*<button onClick={atualizarKardex} style={primaryButtonStyle}>
          Atualizar Dados
        </button>*/}
                <div style={relatorioManualTableStyle}>
                  <div style={{ display: "flex", flexDirection: "column", gap: "8px" }}>
                    <div style={{ display: "flex", gap: "8px", alignItems: "center" }}>
                      <div style={{ flex: 1 }}>
                        <input
                          type="text"
                          placeholder="Filtrar por número"
                          value={filtroNumero}
                          onChange={(e) => setFiltroNumero(e.target.value)}
                          style={{
                            width: "100%",
                            padding: 8,
                            border: "1px solid #ccc",
                            borderRadius: 4,
                          }}
                        />
                      </div>
                      <button onClick={filtrarPorNumero} style={primaryButtonStyle}>
                        Filtrar
                      </button>
                    </div>
                  </div>
                  <table style={{ width: "100%", borderCollapse: "collapse", marginTop: "8px" }}>
                    <thead>
                      <tr>
                        <th style={kardexThStyle}>Número</th>
                        <th style={kardexThStyle}>Endereço</th>
                        <th style={kardexThStyle}>Tipo Endereço</th>
                        <th style={kardexThStyle}>Movimentação</th>
                        <th style={kardexThStyle}>Quantidade</th>
                        <th style={kardexThStyle}>Descrição do Produto</th>
                        <th style={kardexThStyle}>Código do Produto</th>
                        <th style={kardexThStyle}>Código de Barras</th>
                        <th style={kardexThStyle}>OS</th>
                        <th style={kardexThStyle}>Data de Inserção</th>
                        <th style={kardexThStyle}>Data de Atualização</th>
                      </tr>
                    </thead>
                    <tbody>
                      {kardexData.map((item, idx) => (
                        <tr key={idx}>
                          <td style={kardexTdStyle}>{item.numero}</td>
                          <td style={kardexTdStyle}>{item.endereco}</td>
                          <td style={kardexTdStyle}>{item.tipo_endereco}</td>
                          <td style={kardexTdStyle}>{item.movimentacao}</td>
                          <td style={kardexTdStyle}>{item.quantidade}</td>
                          <td style={kardexTdStyle}>{item.produto_descricao}</td>
                          <td style={kardexTdStyle}>{item.produto_codigo}</td>
                          <td style={kardexTdStyle}>{item.produto_codigo_barras}</td>
                          <td style={kardexTdStyle}>{item.os}</td>
                          <td style={kardexTdStyle}>{formatarData(item.data_insert)}</td>
                          <td style={kardexTdStyle}>{formatarData(item.data_update)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};

export default TabelaGenerica2;
