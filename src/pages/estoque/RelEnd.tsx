"use client";

import { useState, useEffect } from "react";
import { apiClient } from "@/services/api/apiClient";
import { useUserContext } from "@/contexts/UserContext";
import { Chart } from 'chart.js/auto';

import InputForm from "@/components/Form/InputForm";
import BotaoPadrao from "@/components/Button/BotaoPadrao";
import TabelaGenerica from "@/components/TabelaGenerica/TabelaGenerica";
import SelectModal from "@/components/GetApi/ModalGet";
import addNotification from "@/components/Notificacao/notification";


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

interface Props {
  endpoint: string; // ex: "/api/missoes/"
}

// Ajustar o tipo Coluna para incluir a propriedade render
interface Coluna {
  chave: string;
  titulo: string;
  largura?: string;
  render?: (valor: any) => string;
}

export default function ConsultaComPaginacao({ endpoint }: Props) {
  const { empresaSelecionada, filialSelecionada } = useUserContext(); // Obtém empresa e filial do contexto
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [showModalArmazem, setShowModalArmazem] = useState(false);
  const [showModalRua, setShowModalRua] = useState(false);
  const [showModalBloco, setShowModalBloco] = useState(false);
  const [showModalNivel, setShowModalNivel] = useState(false);  
  const [showModalTipo, setShowModalTipo] = useState(false);
  const [showModalBloqueio, setShowModalBloqueio] = useState(false);
  const [filtrosConsulta, setFiltrosConsulta] = useState<any>(null);
  const [dados, setDados] = useState<any[]>([]);
  const [consultado, setConsultado] = useState(false);
  const [paginaAtual, setPaginaAtual] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento

  const [form, setForm] = useState<any>({
    empresa: empresaSelecionada, // Preenche com a empresa do contexto
    filial: filialSelecionada,   // Preenche com a filial do contexto
    tipo: "",
    codigo: "",
  });


  // Atualiza valores do formulário
  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev: any) => ({ ...prev, [name]: value }));
  };

  // Atualiza empresa e filial automaticamente ao carregar o componente
  {/*useEffect(() => {
    setForm((prev: any) => ({
      ...prev,
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    }));
  }, [empresaSelecionada, filialSelecionada]);*/}

  // Submete consulta com filtros
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setPaginaAtual(1); // Reinicia na página 1
    setFiltrosConsulta({ ...form }); // Salva os filtros para a consulta
    setConsultado(false); // Permite nova consulta
  };

  // Função principal de consulta
  const consultarComFiltros = async (filtros: any, pagina = 1) => {
    const { empresa, filial, tipo, rua, bloco, nivel, fixo, bloqueio, uz, sku, codigo } = filtros;
    if (!empresa || !filial) {
      addNotification('warning', 'Atenção', 'Preencha os campos obrigatórios: Empresa e Filial.');
      return;
    }

    setLoading(true); // Indica que o carregamento começou

    try {
      const limit = 20; // Define o limite de itens por página
      const offset = (pagina - 1) * limit; // Calcula o offset com base na página atual
      const queryParams = new URLSearchParams({
        empresa,
        filial,
        ...Object.fromEntries(
          Object.entries({ tipo, rua, bloco, nivel, fixo, bloqueio, uz, sku, codigo })
            .filter(([_, value]) => value) // Inclui apenas campos preenchidos
        ),
        limit: String(limit),
        offset: String(offset),
      });

      const endpointUrl = `/relatorio_estoque/saldo_estoque/?${queryParams.toString()}`;

      //("🔍 Consultando:", endpointUrl);

      // Chamada da API usando apiClient
      const resultado = await apiClient.get(endpointUrl);

      if (!resultado.success) {
        addNotification('danger', 'Erro na consulta', `Detalhe do erro: ${resultado.detail}`);
        return;
      }

      const json = resultado.data;

      // Ajuste para acessar o array results do retorno
      if (!json || !Array.isArray(json.results)) {
        addNotification('danger', 'Erro', 'A resposta da API não contém um array "results".');
        console.error("Resposta inesperada da API:", json);
        return;
      }

      // Processar os dados do retorno
      const dadosProcessados = json.results.map((item: any) => {
        const picking = `${item.tipo}${item.rua}${item.bloco}${item.nivel}${item.codigo}`;
        return {
          empresa: item.empresa,
          filial: item.filial,
          armazem: item.armazem,
          identificador: item.identificador,
          tipo: item.tipo,
          rua: item.rua,
          bloco: item.bloco,
          nivel: item.nivel,
          codigo: item.codigo,
          fixo: item.fixo ? "Sim" : "Não",
          capacidade_max: item.capacidade_max,
          capacidade_min: item.capacidade_min,
          bloqueio: item.bloqueio,
          uz: item.uz,
          sku: item.sku,
          descricao: item.descricao,
          qtd: item.qtd,
          ocupacao: item.ocupacao, // Arredonda na segunda casa decimal no retorno da API
          reservas: item.reservas, // Adiciona o campo "Reservas"
          metodo: item.tipo === 'PCKG' ? 'picking' : 'endereco',
          picking: item.tipo === 'PCKG' ? picking : undefined,
          endereco: `${item.tipo}${item.rua}${item.bloco}${item.nivel}${item.codigo}`,
        };
      });

      setDados(dadosProcessados);
      setTotalCount(json.count || 0);
      setConsultado(true);

      //(`✅ Consulta realizada com sucesso! Página ${pagina} carregada (${json.results.length} registros).`);
    } catch (error) {
      console.error("Erro ao consultar API:", error);
      addNotification('danger', 'Erro ao consultar API', 'Verifique o console para mais detalhes.');
    } finally {
      setLoading(false); // Finaliza o carregamento
    }
  };

  // Consulta inicial ou ao mudar de página
  useEffect(() => {
    if (filtrosConsulta) {
      consultarComFiltros(filtrosConsulta, paginaAtual); // Garante que o offset seja recalculado ao mudar de página
    }
  }, [paginaAtual, filtrosConsulta]);

  // Consulta inicial ao carregar a rotina
  {/*useEffect(() => {
    if (form.empresa && form.filial && !consultado) {
      setFiltrosConsulta({ ...form }); // Define os filtros iniciais
      consultarComFiltros(form, 1); // Realiza a consulta na página 1
    }
  }, [form.empresa, form.filial, consultado]);*/}

  function OcupacaoChart({ ocupacao }: { ocupacao: number }) {
    useEffect(() => {
      const canvas = document.getElementById('ocupacaoChart') as HTMLCanvasElement;
      if (!canvas) return; // Verifica se o elemento do canvas existe antes de inicializar o gráfico

      const themeGreenHex = '#20c997'; // Verde
      const themeRedHex = '#dc3545'; // Vermelho

      let chartInstance: Chart | null = null;

      // Inicializa o gráfico
      chartInstance = new Chart(canvas, {
        type: 'doughnut',
        data: {
          labels: [ocupacao + '% Ocupado', (100 - ocupacao) + '% Disponível'],
          datasets: [{
            data: [ocupacao, 100 - ocupacao],
            backgroundColor: [
              themeRedHex, // Ocupado em vermelho
              themeGreenHex // Disponível em verde
            ],
            hoverBackgroundColor: [
              themeRedHex, // Ocupado em vermelho mais foEmpresarte
              themeGreenHex // Disponível em verde mais forte
            ],
            borderWidth: 0
          }]
        }
      });

      // Limpa o gráfico ao desmontar o componente ou atualizar
      return () => {
        if (chartInstance) {
          chartInstance.destroy();
          chartInstance = null;
        }
      };
    }, [ocupacao]);

    return (
      <div style={{ maxWidth: '200px', margin: '0 auto' }}>
        <canvas id="ocupacaoChart"></canvas>
      </div>
    );
  }

  const handleEditar = async (registro: any) => {
    const { empresa, filial, armazem, rua, bloco, nivel, codigo, tipo, capacidade_max, capacidade_min, bloqueio, fixo, sku } = registro;

    if (!empresa || !filial || !armazem || !rua || !bloco || !nivel || !codigo) {
      addNotification('warning', 'Atenção', 'Todos os campos são obrigatórios para edição.');
      return;
    }

    // Validação: Capacidade máxima não pode ser menor que a capacidade mínima
    if (capacidade_max < capacidade_min) {
      addNotification('danger', 'Erro de Validação', 'A capacidade máxima não pode ser menor que a capacidade mínima.');
      return;
    }

    if (fixo === "Sim" && !sku) {
      addNotification(
        'warning',
        'Atenção',
        'O código do produto (SKU) é obrigatório quando o campo "Fixo" está marcado como "Sim".'
      );
      return; // impede que continue sem SKU
    }

    if (fixo === "Sim" && sku) {
      try {
        const vincularPayload = {
          empresa,
          filial,
          armazem,
          produto: sku,
        };

        const pickingvinculo = `${registro.tipo}${registro.rua}${registro.bloco}${registro.nivel}${registro.codigo}`;

        const vincularEndpoint = `/picking/${pickingvinculo}/vincular/`;
        const vincularResponse = await apiClient.post(vincularEndpoint, vincularPayload);

        if (vincularResponse.success) {
          addNotification('success', 'Sucesso', 'Produto vinculado com sucesso!');
        } else {
          addNotification('danger', 'Erro', `Erro ao vincular produto: ${vincularResponse.detail}`);
        }

      } catch (error) {
        console.error('Erro ao vincular produto:', error);
        addNotification(
          'danger',
          'Erro',
          'Erro ao vincular produto. Verifique o console para mais detalhes.'
        );
      }
    }


    //("Registro recebido para edição:", registro); // Adicionado // para depuração

    try {
      let payload: any;
      let endpoint: string;

      if (tipo === 'PCKG') {
        payload = { capacidade_max, capacidade_min, tipo_bloqueio: bloqueio }; // Incluído o campo SKU
        endpoint = `/picking/${codigo}/?empresa=${empresa}&filial=${filial}&armazem=${armazem}&rua=${rua}&bloco=${bloco}&nivel=${nivel}`;
      } else {
        payload = { capacidade_max, capacidade_min, tipo_bloqueio: bloqueio}; // Incluído o campo SKU
        endpoint = `/endereco/${codigo}/?empresa=${empresa}&filial=${filial}&armazem=${armazem}&rua=${rua}&bloco=${bloco}&nivel=${nivel}`;
      }

      const resultado = await apiClient.patch(endpoint, payload);

      ////("🔄 Editando registro:", endpoint, payload);

      if (resultado.success) {
        addNotification('success', 'Sucesso', 'Registro atualizado com sucesso!');
        setFiltrosConsulta((prev: any) => ({ ...prev })); // Recarrega os dados com os filtros atuais
      } else {
        addNotification('danger', 'Erro', `Erro ao atualizar registro: ${resultado.detail}`);
      }
    } catch (error) {
      console.error('Erro ao atualizar registro:', error);
      addNotification('danger', 'Erro', 'Erro ao atualizar registro. Verifique o console para mais detalhes.');
    }
  };

 
  return (
    <div
      style={{
        padding: "0.5rem",
        background: "linear-gradient(90deg, #f5f7fa 0%, #c3cfe2 100%)",
        minHeight: "100vh",
      }}
    >
      <div
        style={{
          background: "#fff",
          borderRadius: "6px", // Reduzido o border-radius
          boxShadow: "0 1px 6px #0001", // Reduzida a sombra
          padding: "0.8rem", // Reduzido o padding interno
          marginBottom: "0.8rem", // Reduzido o espaçamento inferior
        }}
      >
        <h5 style={{ fontWeight: "bold", color: "#000000", marginBottom: "0.8rem" }}>
          Relatório de Saldo em Estoque
        </h5>


        <form
          onSubmit={handleSubmit}
          style={{
            display: "flex", // Alterado para flexbox
            flexWrap: "wrap", // Permite quebra de linha em telas menores
            gap: "0.5rem", // Espaçamento entre os campos
            alignItems: "center", // Alinha os campos verticalmente
          }}
        >
          <InputForm
            label={
              <>
                <span style={{ fontWeight: "bold" }}>Empresa</span>{" "}
                <span style={{ color: "red" }}>*</span>
              </>
            }
            name="empresa"
            placeholder="Selecione a empresa"
            value={form.empresa}
            onChange={handleChange}
            onSearch={() => setShowModalEmpresa(true)}
            style={{ fontSize: "0.8rem", padding: "4px", width: "150px" }} // Definido largura fixa
            flex={undefined}
            maxLength={undefined}
            estiloColunas={undefined}
          />
          {showModalEmpresa && (
            <SelectModal
              title="Selecionar Empresa"
              url="http://209.97.151.222:8003/api/v1/empresa/"
              displayField={(item: Empresa) => `${item.codigo} - ${item.nome_fantasia}`}
              onSelect={(empresa: Empresa) => {
                setForm((prev: any) => ({ ...prev, empresa: empresa.codigo, filial: "" }));
                setShowModalEmpresa(false);
              }}
              onClose={() => setShowModalEmpresa(false)}
            />
          )}

          <InputForm
            label={
              <>
                <span style={{ fontWeight: "bold" }}>Filial</span>{" "}
                <span style={{ color: "red" }}>*</span>
              </>
            }
            name="filial"
            placeholder="Selecione a filial"
            value={form.filial}
            onChange={handleChange}
            onSearch={() => {
              if (!form.empresa) {
                addNotification('warning', 'Atenção', 'Selecione primeiro uma empresa!');
                return;
              }
              setShowModalFilial(true);
            }}
            style={{ fontSize: "0.8rem", padding: "4px", width: "150px" }} // Definido largura fixa
            flex={undefined}
            maxLength={undefined}
            estiloColunas={undefined}
          />
          {showModalFilial && (
            <SelectModal
              title="Selecionar Filial"
              url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${form.empresa}`}
              displayField={(item: Filial) => `${item.codigo} - ${item.nome_fantasia}`}
              onSelect={(filial: Filial) => {
                setForm((prev: any) => ({ ...prev, filial: filial.codigo }));
                setShowModalFilial(false);
              }}
              onClose={() => setShowModalFilial(false)}
            />
          )}

          <InputForm
            label="Tipo"
            name="tipo"
            placeholder="Selecione o tipo"
            value={form.tipo}
            onChange={handleChange}
            onSearch={() => setShowModalTipo(true)} // Abre o modal de seleção de tipo
            style={{ fontSize: "0.8rem", padding: "4px", width: "150px" }}
            flex={undefined}
            maxLength={undefined}
            estiloColunas={undefined}
          />
          {showModalTipo && (
            <SelectModal
              title="Selecionar Tipo"
              url={`http://209.97.151.222:8003/api/v1/endereco-tipo/?empresa=${form.empresa}&filial=${form.filial}`}
              displayField={(item: any) => `${item.codigo} - ${item.descricao}`}
              onSelect={(tipo: { codigo: string; descricao: string }) => {
                setForm((prev: any) => ({ ...prev, tipo: tipo.codigo }));
                setShowModalTipo(false);
              }}
              onClose={() => setShowModalTipo(false)}
            />
          )}

          <InputForm
            label="Código"
            name="codigo"
            placeholder="Digite o código"
            value={form.codigo}
            onChange={handleChange}
            style={{ fontSize: "0.8rem", padding: "4px", width: "150px" }}
            flex={undefined}
            maxLength={undefined}
            estiloColunas={undefined}
            onSearch={undefined}
          />

          {/* Campos adicionais para os novos filtros */}
          <InputForm
            label="Rua"
            name="rua"
            placeholder="Digite a rua"
            value={form.rua}
            onChange={handleChange}
            onSearch={() => setShowModalRua(true)}
            style={{ fontSize: "0.8rem", padding: "4px", width: "150px" }} 
            flex={undefined} 
            maxLength={undefined} 
            estiloColunas={undefined}        
             />
            {showModalRua && (
                  <SelectModal
                    title="Selecionar Rua"
                    url={`http://209.97.151.222:8003/api/v1/endereco-rua/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}`}
                    displayField={(item: any) => `${item.codigo} - ${item.descricao}`}
                    onSelect={(item: any) => {
                      setForm((prev: any) => ({ ...prev, rua: item.codigo, bloco: "" }));
                      setShowModalRua(false);
                    }}
                    onClose={() => setShowModalRua(false)}
                  />
              )}

          <InputForm
            label="Bloco"
            name="bloco"
            placeholder="Digite o bloco"
            value={form.bloco}
            onChange={handleChange}
            onSearch={() => setShowModalBloco(true)}
            style={{ fontSize: "0.8rem", padding: "4px", width: "150px" }} flex={undefined} maxLength={undefined} estiloColunas={undefined}          
            />
            {showModalBloco && (
                <SelectModal
                  title="Selecionar Bloco"
                  url={`http://209.97.151.222:8003/api/v1/endereco-bloco/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}&rua=${form.rua}`}
                  displayField={(item: any) => `${item.codigo} - ${item.descricao}`}
                  onSelect={(item: any) => {
                    setForm((prev: any) => ({ ...prev, bloco: item.codigo }));
                    setShowModalBloco(false);
                  }}
                  onClose={() => setShowModalBloco(false)}
                />
            )}
          <InputForm
            label="Nível"
            name="nivel"
            placeholder="Digite o nível"
            value={form.nivel}
            onChange={handleChange}
            onSearch={() => setShowModalNivel(true)}
            style={{ fontSize: "0.8rem", padding: "4px", width: "150px" }} 
            flex={undefined} 
            maxLength={undefined} 
            estiloColunas={undefined}        
            />
            {/* Modal para selecionar nível */}
            {showModalNivel && (
              <SelectModal
                title="Selecionar Nível"
                url={`http://209.97.151.222:8003/api/v1/endereco-nivel/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}&rua=${form.rua}&bloco=${form.bloco}`}
                displayField={(item) => `${(item as { codigo: string; descricao: string }).codigo} - ${(item as { codigo: string; descricao: string }).descricao}`}
                onSelect={(nivel: { codigo: string; descricao: string }) => {
                  setForm((prev: any) => ({ ...prev, nivel: nivel.codigo }));
                  setShowModalNivel(false);
                }}
                onClose={() => setShowModalNivel(false)}
              />
            )}
            
          <InputForm
            label="Fixo"
            name="fixo"
            placeholder="Sim/Não"
            value={form.fixo}
            onChange={handleChange}
            style={{ fontSize: "0.8rem", padding: "4px", width: "150px" }}
            flex={undefined} 
            maxLength={undefined} 
            estiloColunas={undefined} 
            onSearch={undefined}          />
          <InputForm
            label="Bloqueio"
            name="bloqueio"
            placeholder="Digite o bloqueio"
            value={form.bloqueio}
            onChange={handleChange}
            onSearch={() => setShowModalBloqueio(true)}
            style={{ fontSize: "0.8rem", padding: "4px", width: "150px" }} flex={undefined} maxLength={undefined} estiloColunas={undefined} onSearch={undefined}          />
          <InputForm
            label="UZ"
            name="uz"
            placeholder="Digite a UZ"
            value={form.uz}
            onChange={handleChange}
            style={{ fontSize: "0.8rem", padding: "4px", width: "150px" }} flex={undefined} maxLength={undefined} estiloColunas={undefined} onSearch={undefined}          />
          <InputForm
            label="SKU"
            name="sku"
            placeholder="Digite o SKU"
            value={form.sku}
            onChange={handleChange}
            style={{ fontSize: "0.8rem", padding: "4px", width: "150px" }} flex={undefined} maxLength={undefined} estiloColunas={undefined} onSearch={undefined}          />
          <BotaoPadrao type="submit" label="Consultar" onClick={undefined} />
            <BotaoPadrao
              type="button"
              label="Exportar Excel"
              tipo="verde"
              onClick={() => {
                if (dados.length === 0) {
                  addNotification('warning', 'Atenção', 'Nenhum dado disponível para exportar.');
                  return;
                }
                const XLSX = require("xlsx");
                const dadosParaExportar = dados.map(item => ({
                  ID: item.identificador,
                  Empresa: item.empresa,
                  Filial: item.filial,
                  Armazém: item.armazem,
                  Tipo: item.tipo,
                  Rua: item.rua,
                  Bloco: item.bloco,
                  Nível: item.nivel,
                  Código: item.codigo,
                  Fixo: item.fixo ? "Sim" : "Não",
                  "Cap. Máx.": item.capacidade_max,
                  "Cap. Mín.": item.capacidade_min,
                  Bloqueio: item.bloqueio,
                  UZ: item.uz,
                  SKU: item.sku,
                  Descrição: item.descricao,
                  Quantidade: item.qtd,
                  "Ocupação (%)": item.ocupacao,
                }));
                const worksheet = XLSX.utils.json_to_sheet(dadosParaExportar);
                const workbook = XLSX.utils.book_new();
                XLSX.utils.book_append_sheet(workbook, worksheet, "Relatório Estoque");
                XLSX.writeFile(workbook, "Relatorio_Estoque.xlsx");
              }}
            />
            <div>
          </div>

          <form>   
              <OcupacaoChart ocupacao={parseFloat((dados.reduce((sum, item) => sum + (item.ocupacao || 0), 0) / (dados.length || 1)).toFixed(2))} />          
          </form>

          </form>
      </div>
      {loading && (
        <div className="d-flex justify-content-center" style={{ marginTop: '1rem' }}>
          <div className="spinner-border" role="status">
            <span className="sr-only">Loading...</span>
          </div>
        </div>
      )}
      {consultado && (
        <div
          style={{
            background: "#fff",
            borderRadius: "6px",
            boxShadow: "0 1px 6px #0001",
            padding: "0.8rem",
            overflowX: "auto",
          }}
        >
          <h6 style={{ fontWeight: "bold", color: "#555", marginBottom: "0.8rem" }}>
            Resultados ({totalCount} registros)
          </h6>

          {dados.length === 0 ? (
            <p style={{ color: "#999", textAlign: "center", fontWeight: "bold" }}>
              Não tem movimento
            </p>
          ) : (
            <>
              <TabelaGenerica
                colunas={[
                  { chave: "identificador", titulo: "ID", largura: "50px" },
                  { chave: "empresa", titulo: "Empresa", largura: "100px" },
                  { chave: "filial", titulo: "Filial", largura: "100px" },
                  { chave: "armazem", titulo: "Armazém", largura: "100px" },
                  { chave: "tipo", titulo: "Tipo", largura: "80px" },
                  { chave: "rua", titulo: "Rua", largura: "80px" },
                  { chave: "bloco", titulo: "Bloco", largura: "80px" },
                  { chave: "nivel", titulo: "Nível", largura: "80px" },
                  { chave: "codigo", titulo: "Código", largura: "100px" },
                  { chave: "fixo", titulo: "Fixo", largura: "80px" },
                  { chave: "capacidade_max", titulo: "Cap. Máx.", largura: "100px" },
                  { chave: "capacidade_min", titulo: "Cap. Mín.", largura: "100px" },
                  { chave: "bloqueio", titulo: "Bloqueio", largura: "80px" },
                  { chave: "uz", titulo: "UZ", largura: "80px" },
                  { chave: "sku", titulo: "SKU", largura: "100px" },
                  { chave: "descricao", titulo: "Descrição", largura: "150px" },
                  { chave: "qtd", titulo: "Qtd", largura: "80px" },
                  { chave: "reservas", titulo: "Reservas", largura: "80px" }, // Adicionado campo "Reservas"
                  { chave: "ocupacao", titulo: "Ocupação (%)", largura: "100px", render: (valor: any) => `${valor}%` },
                ]}
                dados={dados}
                desativarEdicao={false}
                desativarExclusao
                onEditar={handleEditar}
                habilitarImpressao={true}
                apiEndpoint="/endereco/"
                camposNaoEditaveis={['identificador', 'empresa', 'filial', '', 'rua', 'bloco', 'nivel', 'codigo', 'uz', 'descricao', 'qtd', 'ocupacao', 'armazem']}
              />
            </>
          )}

          {/* Paginação Bootstrap */}
          {totalCount > 20 && (
            <nav
              aria-label="Page navigation example"
              style={{ marginTop: "0.8rem", display: "flex", justifyContent: "center" }}
            >
              <ul className="pagination">
                {/* "Previous" */}
                <li className={`page-item${paginaAtual === 1 ? " disabled" : ""}`}>
                  <button
                    className="page-link"
                    type="button"
                    disabled={paginaAtual === 1}
                    onClick={() => setPaginaAtual((p) => Math.max(p - 1, 1))}
                  >
                    Previous
                  </button>
                </li>
                {/* Mostra até 5 páginas, ajustando o intervalo conforme necessário */}
                {Array.from({ length: Math.min(5, Math.ceil(totalCount / 20)) }, (_, i) => {
                  const startPage = Math.max(1, paginaAtual - 2); // Define o início do intervalo
                  const page = startPage + i;
                  if (page > Math.ceil(totalCount / 20)) return null; // Não exibe páginas além do total
                  return (
                    <li
                      key={page}
                      className={`page-item${paginaAtual === page ? " active" : ""}`}
                    >
                      <button
                        className="page-link"
                        type="button"
                        onClick={() => setPaginaAtual(page)}
                      >
                        {page}
                      </button>
                    </li>
                  );
                })}
                {/* "Next" */}
                <li
                  className={`page-item${
                    paginaAtual === Math.ceil(totalCount / 20) ? " disabled" : ""
                  }`}
                >
                  <button
                    className="page-link"
                    type="button"
                    disabled={paginaAtual === Math.ceil(totalCount / 20)}
                    onClick={() => setPaginaAtual((p) => p + 1)}
                  >
                    Next
                  </button>
                </li>
              </ul>
            </nav>
          )}
        </div>
      )}
    </div>
  );
}