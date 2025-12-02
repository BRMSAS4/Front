import { apiClient } from "@/services/api/apiClient";
import React, { useState } from "react";
import { FaEdit, FaTrash, FaPrint, FaSearch } from "react-icons/fa";
import { JSX } from "react/jsx-runtime";
import SelectModal from "@/components/GetApi/ModalGet";
import addNotification from "../Notificacao/notification";

export interface Coluna {
  chave: string;
  titulo: string;
  largura?: string;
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
  apiEndpoint: string; // URL da API recebida via props
  habilitarImpressao?: boolean;
  empresa?: string;
  filial?: string;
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
  habilitarImpressao = false,
  renderCampo,
  legendaTipos = [],
  apiEndpoint,
  empresa = "",
  filial = "",
}) => {
  // Estado para modal de impressão
  const [showModalImpressao, setShowModalImpressao] = useState(false);
  const [empresaImpressao, setEmpresaImpressao] = useState("");
  const [filialImpressao, setFilialImpressao] = useState("");
  const [itemImpressao, setItemImpressao] = useState<any | null>(null);
  const [itemCodigoImpressao, setItemCodigoImpressao] = useState<any | null>(null);
  const [itemAmazemaImpressao, setItemAmazemaImpressao] = useState<any | null>(null);
  const [itemskuImpressao, setItemskuImpressao] = useState<any | null>(null);
  const [itemPickingImpressao, setItemPickingImpressao] = useState<any | null>(null);
  const [itemNumeroPalletImpressao, setItemNumeroPalletImpressao] = useState<any | null>(null);
  const [itemCodigoOs, setItemCodigoOs] = useState<any | null>(null);
  const [itemVolOs, setItemVolOs] = useState<any | null>(null);
  const [itemEnderecoImpressao, setItemEnderecoImpressao] = useState<any | null>(null);
  //const [itemPickingImpressao, setItemPickingImpressao] = useState<any | null>(null);
  const [quantidadeImpressao, setQuantidadeImpressao] = useState("1");
  const [metodoImpressao, setMetodoImpressao] = useState<string>(""); // Adicionado estado para metodoImpressao

  const handleAbrirImpressao = (item: any) => {
    //("Item para impressão:", item);
    setItemImpressao(item);
    setEmpresaImpressao(item.empresa || item.empresa_codigo); // vem do form de consulta (props)
    setFilialImpressao(item.filial || item.filial_codigo);   // vem do form de consulta (props)
    

    // Valida se o método está presente no item antes de definir
    if (!item.metodo) {
      addNotification("warning", "Aviso", "O método de impressão não foi definido para este item.");
      return;
    }

    setMetodoImpressao(item.metodo); // vem do form de consulta (props)
    setItemCodigoImpressao(item.numero); // vem do form de consulta (props)
    setItemAmazemaImpressao(item.armazem); // vem do form de consulta (props)
    setItemskuImpressao(item.codigo); // vem do form de consulta (props)
    setItemPickingImpressao(item.picking); // vem do form de consulta (props)
    setItemNumeroPalletImpressao(item.numero); // vem do form de consulta (props)
    setItemCodigoOs(item.codigo); // vem do form de consulta (props)
    setItemVolOs(item.volume); // vem do form de consulta (props)
    setItemEnderecoImpressao(item.endereco); // vem do form de consulta (props)
    setQuantidadeImpressao("1");
    setShowModalImpressao(true);
  };

  const handleImprimir = async () => {
    try {
      if (!metodoImpressao) {
        throw new Error("O método de impressão não foi definido.");
      }

      const qtd = quantidadeImpressao ? Number(quantidadeImpressao) : 0;
      const payload = {
        empresa: empresaImpressao,
        filial: filialImpressao,
        ...(metodoImpressao === 'uz'
          ? { uz: itemCodigoImpressao } // Use 'uz' field for 'uz' method
          : metodoImpressao === 'produto'
          ? { empresa: empresaImpressao, filial: filialImpressao, armazem: '0001', sku: itemskuImpressao, qtd } // Adjusted for 'produto' method
          : metodoImpressao === 'picking'
          ? { empresa: empresaImpressao, filial: filialImpressao, armazem: '0001', picking: itemPickingImpressao } // New case for 'picking' method
          : metodoImpressao === 'pallet_separacao'
          ? { empresa: empresaImpressao, filial: filialImpressao, numero: itemNumeroPalletImpressao, qtd } // New case for 'pallet_separacao' method
          : metodoImpressao === 'packing_list'
          ? { empresa: empresaImpressao, filial: filialImpressao, os: itemCodigoOs, volume: itemVolOs } // New case for 'packing_list' method
          : metodoImpressao === 'endereco'
          ? { empresa: empresaImpressao, filial: filialImpressao, armazem: itemAmazemaImpressao, endereco: itemEnderecoImpressao } // New case for 'endereco' method
          : {}),
        };

      //('Payload being sent:', payload);

      await apiClient.post(`/setup-printer/printing/${metodoImpressao}/`, payload);


      addNotification("success", "Sucesso", "Impressão enviada com sucesso!");
    } catch (error) {
      addNotification("danger", "Erro", "Erro ao enviar impressão.");
      console.error(error);
    }
    setShowModalImpressao(false);
    setItemImpressao(null);
    setQuantidadeImpressao("");
  };
  const [itemEditando, setItemEditando] = useState<any | null>(null);
  const [formEdit, setFormEdit] = useState<any>({});
  const [relatorio, setRelatorio] = useState<string | null>(null);
  const fonte = "valor_da_fonte"; // Exemplo de valor da variável fonte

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
  //(apiEndpoint)
  const gerarRelatorio = async () => {
    if (!apiEndpoint) {
      console.error("O endpoint da API não foi fornecido.");
      setRelatorio("Erro: O endpoint da API não foi fornecido.");
      return;
    }

    try {
      //("Chamando o endpoint:", apiEndpoint); // Log para verificar o valor
      const response = await apiClient.post(apiEndpoint, { fonte });
      setRelatorio(JSON.stringify(response.data, null, 2)); // Formata a resposta como JSON
    } catch (error) {
      console.error("Erro ao gerar relatório:", error);
      setRelatorio("Erro ao gerar relatório.");
    }
  };

  const confirmarDelecao = (item: any) => {
    const campos = Object.entries(item)
      .map(([chave, valor]) => `${chave}: ${valor}`)
      .join('\n');

    const mensagem = `Tem certeza que deseja excluir o registro com os seguintes dados?\n${campos}`;

    if (window.confirm(mensagem)) {
      onDeletar(item);
    }
  };

  const [showModalConsulta, setShowModalConsulta] = useState(false);
	const [campoConsulta, setCampoConsulta] = useState<string | null>(null);
	const [urlConsulta, setUrlConsulta] = useState<string>("");
	const [displayFieldConsulta, setDisplayFieldConsulta] = useState<(item: any) => string>(() => (item: any) => "");

	// Função para abrir o modal de consulta
	const abrirConsultaCampo = (
    campo: string,
    url: string,
    displayField: (item: any) => string,
) => {
    // Adiciona os parâmetros de empresa e filial à URL
    const urlComParametros = `${url}?empresa=${empresa}&filial=${filial}`;

    setCampoConsulta(campo);
    setUrlConsulta(urlComParametros); // Define a URL com os parâmetros
    setDisplayFieldConsulta(() => displayField);
    setShowModalConsulta(true);
};

	// Função para tratar a seleção no modal
	const handleSelecionarConsulta = (valor: any) => {
		if (campoConsulta) {
			setFormEdit((prev: any) => ({ ...prev, [campoConsulta]: valor }));

			// Gatilho para empresa e filial
			if (campoConsulta === "empresa") {
				setEmpresaImpressao(valor);
			} else if (campoConsulta === "filial") {
				setFilialImpressao(valor);
			}
		}
		setShowModalConsulta(false);
	};

  return (
    <>
  <table style={{ width: "100%", borderCollapse: "collapse", tableLayout: "auto" }}>
        <thead>
          <tr>
            {colunas.map((col) => (
              <th
                key={col.chave}
                style={{
                  border: "1px solid #ccc",
                  padding: "4px 6px", // Reduzido o padding
                  backgroundColor: "#e3f2fd",
                  textAlign: "left",
                  whiteSpace: "nowrap", // Evita quebra de texto no cabeçalho
                }}
              >
                {col.titulo}
              </th>
            ))}
            <th
              style={{
                border: "1px solid #ccc",
                padding: "4px 6px", // Reduzido o padding
                backgroundColor: "#e3f2fd",
                textAlign: "center",
                whiteSpace: "nowrap",
              }}
            >
              Ações
            </th>
          </tr>
        </thead>
        <tbody>
          {dados.map((item, idx) => (
            <tr
              key={idx}
              style={{
                ...(item._style || {}),
                backgroundColor: item._style?.backgroundColor || (idx % 2 === 0 ? "#f9f9f9" : "#ffffff"),
              }}
            >
              {colunas.map((col) => (
                <td
                  key={col.chave}
                  style={{
                    border: "1px solid #ccc",
                    padding: "4px 6px",
                    textAlign: "left",
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                  title={item[col.chave]}
                >
                  {renderCampo
                    ? renderCampo(col, item[col.chave], item)
                    : item[col.chave]}
                </td>
              ))}
              <td
                style={{
                  border: "1px solid #ccc",
                  padding: "4px 6px",
                  textAlign: "center",
                  whiteSpace: "nowrap",
                }}
              >
                {!desativarEdicao && (
                  <button
                    onClick={() => abrirModalEdicao(item)}
                    style={{
                      marginRight: "4px",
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
                    onClick={() => confirmarDelecao(item)}
                    style={{
                      marginRight: "4px",
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    <FaTrash color="#d32f2f" />
                  </button>
                )}
                {habilitarImpressao && (
                  <button
                    onClick={() => handleAbrirImpressao(item)}
                    style={{
                      background: "none",
                      border: "none",
                      cursor: "pointer",
                    }}
                  >
                    <FaPrint color="#1976d2" />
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
            zIndex: 9998, // Ajustado para ficar abaixo do modal de consulta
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
                      <div style={{ display: "flex", gap: 8 }}>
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
                          {/* Adiciona o botão de consulta para campos específicos */}
                          {(col.chave === "transportadora" || col.chave === "outroCampo") && (
                            <button
                              onClick={() =>
                                abrirConsultaCampo(
                                  col.chave,
                                  `${apiEndpoint}/${col.chave}/`, // URL base para consulta
                                  (item) => `${item.codigo} - ${item.nome}` // Exibe código e nome do item
                                )
                              }

                            >
                                🔍
                            
                            </button>
                          )}
                      </div>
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
              {/*<button
                onClick={gerarRelatorio}
                style={{
                  padding: "6px 16px",
                  background: "#4caf50",
                  color: "#fff",
                  border: "none",
                  borderRadius: 4,
                  cursor: "pointer",
                }}
              >
                Gerar Relatório
              </button>*/}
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

      {/* Modal de impressão customizado */}
      {showModalImpressao && (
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
              minWidth: 320,
              maxWidth: "90vw",
              border: "2px solid #1976d2",
              boxShadow: "0 2px 12px #0002"
            }}
          >
            <h2 style={{ marginBottom: 16, color: '#000' }}>Impressão de Etiqueta</h2>
            <div style={{ display: 'flex', gap: 24, flexWrap: 'wrap', marginBottom: 16 }}>
              <div style={{ display: 'flex', flexDirection: 'column', minWidth: 180 }}>
                <label style={{ fontWeight: 500, marginBottom: 6 }}>Quantidade:</label>
                <input
                  value={quantidadeImpressao}
                  onChange={e => setQuantidadeImpressao(e.target.value)}
                  placeholder="Digite a quantidade"
                  style={{ padding: 6, border: '1px solid #ccc', borderRadius: 4 }}
                />
              </div>
            </div>
            <div style={{ display: 'flex', gap: 15, marginTop: 24 }}>
              <button
                onClick={() => { setShowModalImpressao(false); setItemImpressao(null); }}
                style={{ padding: '5px 10px', background: '#df1818', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}
              >
                Cancelar
              </button>
              <button
                onClick={handleImprimir}
                style={{ padding: '5px 10px', background: '#1976d2', color: '#fff', border: 'none', borderRadius: 4, cursor: 'pointer' }}
              >
                Imprimir
              </button>
            </div>
          </div>
        </div>
      )}
      {relatorio && (
        <div
          style={{
            marginTop: 16,
            padding: 16,
            background: "#f5f5f5",
            border: "1px solid #ccc",
            borderRadius: 4,
            whiteSpace: "pre-wrap",
            fontFamily: "monospace",
          }}
        >
          {relatorio}
        </div>
      )}

      {/* Modal de consulta */}
			{showModalConsulta && (
				<div
					style={{
						position: "fixed",
						top: 0,
						left: 0,
						width: "100vw",
						height: "100vh",
						background: "rgba(0,0,0,0.5)",
						display: "flex",
						alignItems: "center",
						justifyContent: "center",
						zIndex: 9999, // Ajustado para ficar acima do modal de edição
					}}
				>
					<SelectModal
						title="Selecionar Registro"
						url={urlConsulta} // URL dinâmica
						displayField={displayFieldConsulta} // Função de exibição dinâmica
						onSelect={(item) => handleSelecionarConsulta(item.codigo)} // Retorna o valor selecionado
						onClose={() => setShowModalConsulta(false)}
					/>
				</div>
			)}
    </>
  );
};

export default TabelaGenerica;

function setMetodoImpressao(metodo: any) {
  throw new Error("Function not implemented.");
}
