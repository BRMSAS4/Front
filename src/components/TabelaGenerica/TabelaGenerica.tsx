import React, { useState } from "react";
import { FaEdit, FaTrash } from "react-icons/fa";

export interface Coluna {
  chave: string;
  titulo: string;
}

export interface TabelaGenericaProps {
  colunas: Coluna[];
  dados: any[];
  onEditar: (item: any) => void;
  onDeletar: (item: any) => void;
  camposNaoEditaveis?: string[];
}


const TabelaGenerica: React.FC<TabelaGenericaProps> = ({ colunas, dados, onEditar, onDeletar, camposNaoEditaveis = [] }) => {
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

  const salvarEdicao = () => {
    onEditar(formEdit);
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
                  backgroundColor: "#e3f2fd" // azul clara
                }}
              >
                {col.titulo}
              </th>
            ))}
            <th style={{ border: "1px solid #ccc", padding: "8px", backgroundColor: "#e3f2fd" }}>Ações</th>
          </tr>
        </thead>
        <tbody>
          {dados.map((item, idx) => (
            <tr key={idx}>
              {colunas.map((col) => (
                <td key={col.chave} style={{ border: "1px solid #ccc", padding: "8px" }}>{item[col.chave]}</td>
              ))}
              <td style={{ border: "1px solid #ccc", padding: "8px", textAlign: "center" }}>
                <button onClick={() => abrirModalEdicao(item)} style={{ marginRight: "8px", background: "none", border: "none", cursor: "pointer" }}>
                  <FaEdit color="#1976d2" />
                </button>
                <button onClick={() => onDeletar(item)} style={{ background: "none", border: "none", cursor: "pointer" }}>
                  <FaTrash color="#d32f2f" />
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>

      {/* Modal de edição simples */}
      {itemEditando && (
        <div style={{
          position: "fixed",
          top: 0,
          left: 0,
          width: "100vw",
          height: "100vh",
          background: "rgba(0,0,0,0.3)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 9999
        }}>
          <div style={{ background: "#fff", padding: 24, borderRadius: 8, minWidth: 240 }}>
            <h2 style={{ marginBottom: 16 }}>Editar Registro</h2>
            {colunas.map((col) => (
              <div key={col.chave} style={{ marginBottom: 12, display: 'flex', alignItems: 'center' }}>
                <label style={{ fontWeight: 500, marginRight: 12 }}>{col.titulo}:</label>
                <input
                  name={col.chave}
                  value={formEdit[col.chave] ?? ""}
                  onChange={handleChangeEdit}
                  disabled={camposNaoEditaveis.includes(col.chave)}
                  style={{ width: "50%", padding: 6, border: "1px solid #ccc", borderRadius: 4, background: camposNaoEditaveis.includes(col.chave) ? "#f5f5f5" : "#fff" }}
                />
              </div>
            ))}
            <div style={{ display: "flex", gap: 15, justifyContent: "flex-end" }}>
              <button onClick={fecharModalEdicao} style={{ padding: "6px 16px", background: "#df1818", border: "none", borderRadius: 4 }}>Cancelar</button>
              <button onClick={salvarEdicao} style={{ padding: "6px 16px", background: "#1976d2", color: "#fff", border: "none", borderRadius: 4 }}>Salvar</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default TabelaGenerica;
