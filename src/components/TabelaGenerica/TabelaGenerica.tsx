import React, { useState } from "react";
import { FaEdit, FaTrash } from "react-icons/fa";
import { JSX } from "react/jsx-runtime";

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
  legendaTipos?: { tipo: string; cor: string; texto: string; tituloModal: string }[]; // Adicionado
}

const TabelaGenerica: React.FC<TabelaGenericaProps> = ({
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
}) => {
  const [itemEditando, setItemEditando] = useState<any | null>(null);
  const [formEdit, setFormEdit] = useState<any>({});

  const abrirModalEdicao = (item: any) => {
    setItemEditando(item);
    setFormEdit({ ...item });
  };

  const fecharModalEdicao = () => {
    setItemEditando(null);
    setFormEdit({});
  };

  const handleChangeEdit = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormEdit((prev: any) => ({ ...prev, [name]: value }));
  };

  const salvarEdicao = async () => {
    onEditar(formEdit); // Corrigido para enviar o objeto editado
    fecharModalEdicao();
  };

  return (
    <>
      <table style={{ width: "100%", borderCollapse: "collapse" }}>
        <thead>
          <tr>
            {colunas.map((col) => (
              <th
                key={col.chave}
                style={{
                  border: "1px solid #ccc",
                  padding: "8px",
                  backgroundColor: "#e3f2fd",
                }}
              >
                {col.titulo}
              </th>
            ))}
            <th
              style={{
                border: "1px solid #ccc",
                padding: "8px",
                backgroundColor: "#e3f2fd",
              }}
            >
              Ações
            </th>
          </tr>
        </thead>
        <tbody>
          {dados.map((item, idx) => (
            <tr key={idx}>
              {colunas.map((col) => (
                <td
                  key={col.chave}
                  style={{ border: "1px solid #ccc", padding: "8px" }}
                >
                  {renderCampo
                    ? renderCampo(col, item[col.chave], item)
                    : item[col.chave]}
                </td>
              ))}
              <td
                style={{
                  border: "1px solid #ccc",
                  padding: "8px",
                  textAlign: "center",
                }}
              >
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

      {/* Modal de edição simples */}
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
                    legendaTipos.find(l => l.tipo === itemEditando.tipo)?.cor || "#ccc"
                  }`
                : "1px solid #ccc",
            }}
          >
            <h2 style={{ marginBottom: 16 }}>
              Editar Registro
              {itemEditando.tipo && (
                <span
                  style={{
                    marginLeft: 12,
                    background:
                      legendaTipos.find(l => l.tipo === itemEditando.tipo)?.cor || "#ccc",
                    color: "#fff",
                    fontWeight: 600,
                    borderRadius: 4,
                    padding: "2px 12px",
                    textAlign: "center",
                    letterSpacing: 1,
                    minWidth: 90,
                    display: "inline-block",
                    border: `1px solid ${legendaTipos.find(l => l.tipo === itemEditando.tipo)?.cor || "#ccc"}`,
                  }}
                >
                  {legendaTipos.find(l => l.tipo === itemEditando.tipo)?.tituloModal ||
                    itemEditando.tipo}
                </span>
              )}
            </h2>
            <div
              style={{
                display: "flex",
                flexWrap: "wrap",
                gap: 24,
              }}
            >
              {/* Campos das colunas */}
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
                  <label
                    style={{
                      fontWeight: 500,
                      marginBottom: 6,
                    }}
                  >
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
                      background: camposNaoEditaveis.includes(col.chave) ? "#f5f5f5" : "#fff",
                    }}
                  />
                </div>
              ))}
              {/* Campos extras - agora fora do loop das colunas */}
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
                  <label
                    style={{
                      fontWeight: 500,
                      marginBottom: 6,
                    }}
                  >
                    {extra.titulo}:
                  </label>
                  {extra.render ? (
                    extra.render(formEdit[extra.chave], (v: any) =>
                      setFormEdit((prev: any) => ({ ...prev, [extra.chave]: v }))
                    )
                  ) : (
                    <input
                      name={extra.chave}
                      value={formEdit[extra.chave] ?? ""}
                      onChange={e =>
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
            {/* Botões de ação */}
            <div
              style={{
                display: "flex",
                gap: 15,
                justifyContent: "flex-end",
                marginTop: 24,
              }}
            >
              <button
                onClick={fecharModalEdicao}
                style={{
                  padding: "6px 16px",
                  background: "#df1818",
                  color: "#fff",
                  border: "none",
                  borderRadius: 4,
                  cursor: "pointer",
                }}
              >
                Cancelar
              </button>
              <button
                onClick={salvarEdicao}
                style={{
                  padding: "6px 16px",
                  background: "#1976d2",
                  color: "#fff",
                  border: "none",
                  borderRadius: 4,
                  cursor: "pointer",
                }}
              >
                Salvar
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TabelaGenerica;