import React, { useEffect, useState } from "react";
import axios from "axios";
import dynamic from "next/dynamic";
import { apiClient } from "@/services/api/apiClient";
import * as XLSX from "xlsx";

// Carregamento dinâmico do Chart com SSR desativado
const Chart = dynamic(() => import("react-apexcharts"), { ssr: false });

type DockerContainer = {
  id: string;
  nome: string;
  status: string;
  cpu: string;
  memory_1: string;
  swap: string;
  log: string;
  arquives: string[];
};

const Apa = () => {
  const [heatmapData, setHeatmapData] = useState<{ name: string; data: { x: string; y: number }[] }[]>([]);
  const [dockerContainers, setDockerContainers] = useState<DockerContainer[]>([]);
  const [chartOptions, setChartOptions] = useState<any>(null);

  const API_TOKEN =
    "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ0b2tlbl90eXBlIjoiYWNjZXNzIiwiZXhwIjoxNzU2OTQ1NjI2LCJpYXQiOjE3NTY5MDk2MjYsImp0aSI6IjIzZDdmZmFlNzZkYTQ2ZGQ4OGFhZjUwNWIxZjU5ZjM1IiwidXNlcl9pZCI6NX0.lt8CQNk98b9TqQD_NMrvZt3YlMeVcvZ52P50345LIdE";

  // 🔹 Carrega gráfico somente após montagem no cliente
  useEffect(() => {
    fetchDockerContainers();
  }, []);

  // Gatilho para carregar os dados automaticamente ao logar na rotina
  useEffect(() => {
    const loadInitialData = async () => {
      try {
        console.log("Carregando dados iniciais com empresa e filial padrão...");
        await loadEstoqueData();
      } catch (error) {
        console.error("Erro ao carregar dados iniciais:", error);
      }
    };

    loadInitialData();
  }, []);

  const initChart = (seriesData: any[]) => {
    setChartOptions({
      series: seriesData,
      chart: {
        height: 600,
        type: "heatmap",
        toolbar: { show: true },
        animations: { enabled: true, speed: 800 },
      },
      dataLabels: {
        enabled: true,
        style: { colors: ["#fff"], fontSize: "12px" },
      },
      colors: ["#008FFB"],
      title: {
        text: "Heatmap de Estoque - Picking Positions",
        style: { color: "#ffffff", fontSize: "16px" },
      },
      plotOptions: {
        heatmap: {
          shadeIntensity: 0.5,
          radius: 2,
          useFillColorAsStroke: false,
          distributed: true,
          enableShades: true,
          colorScale: {
            ranges: [
              { from: 0, to: 0, name: "Vazio", color: "#6BCF7F" },
              { from: 1, to: 20, name: "Baixo Estoque", color: "##FFD93D" },//"#FF6B6B
              { from: 30, to: 50, name: "Estoque Médio", color: "#ffa83d" },//#FFD93D
              { from: 50, to: 60, name: "Estoque Alto", color: "#FF6B6B" },//"#6BCF7F
              { from: 70, to: 72, name: "Estoque Muito Alto", color: "#bb2727" },//#4D96FF
            ],
          },
        },
      },
      stroke: { width: 2, colors: ["#ffffff"] }, // Linha de separação em negrito
      grid: {
        padding: { right: 30, left: 30, top: 20, bottom: 20 },
        borderColor: "#ffffff", // Cor da linha de separação
        strokeDashArray: 0, // Linha contínua
      },
      tooltip: {
        custom: ({ series, seriesIndex, dataPointIndex, w }: any) => {
          const data = w.globals.initialSeries[seriesIndex].data[dataPointIndex];
          const quantidade = data.y;
          const bloco = w.globals.initialSeries[seriesIndex].name;
          const nivel = data.x;
          return `
            <div style="padding: 10px; background: #1a1a1a; border: 1px solid #444; border-radius: 5px;">
              <div style="color: #fff; font-weight: bold; margin-bottom: 5px;">${bloco}</div>
              <div style="color: #fff; margin-bottom: 5px;"> ${nivel}</div>
              <div style="color: #00ff00; font-size: 14px;">Quantidade: ${quantidade}</div>
              <hr style="border: 0.5px solid #444; margin: 8px 0;" />
              <div style="color: #fff; font-size: 12px;">
              </div>
            </div>`;
        },
      },
      xaxis: {
        type: "category",
        labels: { style: { colors: "#ffffff", fontSize: "11px" } },
        title: { text: "Blocos", style: { color: "#ffffff" } },
      },
      yaxis: {
        labels: { style: { colors: "#ffffff", fontSize: "11px" } },
        title: { text: "Níveis", style: { color: "#ffffff" } },
      },
      legend: {
        position: "bottom",
        labels: { colors: "#ffffff" },
        formatter: (seriesName: string) => `Rua: ${seriesName}`,
      },
    });
  };

  const processEstoqueData = (data: any[]) => {
    const niveis: { [key: string]: { x: string; y: number; cod: string; uz: string }[] } = {};

    data.forEach((item) => {
      const nivel = `Nível ${item.nivel}`;
      const bloco = `Bloco ${item.bloco}`;
      const quantidade = item.qtd || 0;
      const cod = item.codigo || "N/A"; // Adiciona o código
      const uz = item.uz || "N/A"; // Adiciona a uz

      if (!niveis[nivel]) niveis[nivel] = [];
      niveis[nivel].push({ x: bloco, y: quantidade, cod, uz });
    });

    // Ordenar os blocos de cada nível de forma crescente
    Object.keys(niveis).forEach((nivel) => {
      niveis[nivel].sort((a, b) => parseInt(a.x.split(" ")[1]) - parseInt(b.x.split(" ")[1]));
    });

    return Object.keys(niveis).map((nivel) => ({
      name: nivel,
      data: niveis[nivel].map(({ x, y, cod, uz }) => ({
        x: `${x} (Código: ${cod}, UZ: ${uz})`,
        y,
      })),
    }));
  };

  const loadEstoqueData = async () => {
    console.log("Iniciando requisição de dados de estoque...");
    try {
      const response = await apiClient.get(
        "/relatorio_estoque/saldo_estoque/?empresa=03&filial=0101"
      );

      const data = response.data.results || [];
      const processedData = processEstoqueData(data);
      console.log("Dados processados:", processedData);
      setHeatmapData(processedData);
      initChart(processedData);
      console.log("Dados processados e heatmap atualizado.");
    } catch (error) {
      console.error("Erro ao carregar dados de estoque:", error);
    }
  };

  const fetchDockerContainers = async () => {
    {/*const containers = [
      { id: "1", nome: "Container1", status: "running", cpu: "10%", memory_1: "512MB", swap: "256MB", log: "Log do container 1", arquives: ["Exec1", "Exec2"] },
      { id: "2", nome: "Container2", status: "paused", cpu: "5%", memory_1: "256MB", swap: "128MB", log: "Log do container 2", arquives: ["Exec3", "Exec4"] },
    ];
    setDockerContainers(containers);*/}
  };

  const startContainer = (id: string, nome: string) => console.log(`Iniciando container ${nome} (${id})`);
  const stopContainer = (id: string, nome: string) => console.log(`Parando container ${nome} (${id})`);
  const reloadContainer = (id: string, nome: string) => console.log(`Recarregando container ${nome} (${id})`);

  const exportToExcel = () => {
    if (!heatmapData || heatmapData.length === 0) {
      console.warn("Nenhum dado disponível para exportação.");
      return;
    }

    const data = heatmapData.flatMap((corredor) =>
      corredor.data.map((posicao) => ({
        Corredor: corredor.name,
        Posição: posicao.x,
        Quantidade: posicao.y,
      }))
    );

    const worksheet = XLSX.utils.json_to_sheet(data);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Heatmap Estoque");

    XLSX.writeFile(workbook, "heatmap_estoque.xlsx");
  };

  return (
    <div>
      <div className="row">
        <div className="col-md-12">
          <div className="panel panel-inverse">
            <div className="panel-heading">
              <h3 className="panel-title">Heatmap de Estoque - Posições</h3>
              <div style={{ display: "flex", gap: "1rem" }}>
                <button className="btn btn-primary btn-sm" onClick={loadEstoqueData}>
                  <i className="fas fa-sync-alt"></i> Atualizar
                </button>
                <button className="btn btn-success btn-sm" onClick={exportToExcel}>
                  <i className="fas fa-file-excel"></i> Exportar para Excel
                </button>
              </div>
            </div>
            <div className="panel-body">
              {chartOptions && (
                <Chart options={chartOptions} series={chartOptions.series} type="heatmap" height={600} />
              )}
              <p style={{ color: "#000", textAlign: "center", marginTop: "10px", fontSize: "14px", fontWeight: "bold" }}>
                Horizontalmente: Ruas | Verticalmente: Níveis
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="row">
        {dockerContainers.map((container) => (
          <div key={container.id} className="col-md-12">
            <div className="panel panel-inverse">
              <div className="panel-heading">
                <h3 className="panel-title">{container.nome}</h3>
              </div>
              <div className="panel-body">
                <button className="btn btn-success" onClick={() => startContainer(container.id, container.nome)}>
                  Start
                </button>
                <button className="btn btn-danger" onClick={() => stopContainer(container.id, container.nome)}>
                  Stop
                </button>
                <button className="btn btn-secondary" onClick={() => reloadContainer(container.id, container.nome)}>
                  Reload
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Apa;

// 🔹 Funções auxiliares


