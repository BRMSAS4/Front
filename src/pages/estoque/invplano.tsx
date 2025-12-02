'use client';
import React, { useEffect, useState, ChangeEvent } from 'react';
import dynamic from 'next/dynamic';
import { apiClient } from '@/services/api/apiClient';
import * as XLSX from 'xlsx';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import { addNotification } from '@/components/Notificacao/notification';

// Carregamento dinâmico do Chart com SSR desativado
const Chart = dynamic(() => import('react-apexcharts'), { ssr: false });

interface FormData {
  empresa: string;
  filial: string;
  armazem: string;
  codigo: string;
}

const InvPlano = () => {
  const [form, setForm] = useState<FormData>({
    empresa: '',
    filial: '',
    armazem: '',
    codigo: '',
  });

  const [heatmapData, setHeatmapData] = useState<{ name: string; data: { x: string; y: number }[] }[]>([]);
  const [chartOptions, setChartOptions] = useState<any>(null);

  // Atualiza o estado do formulário
  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  // Inicializa o gráfico
  const initChart = (seriesData: any[]) => {
    setChartOptions({
      series: seriesData,
      chart: {
        height: 600,
        type: 'heatmap',
        toolbar: { show: true },
        animations: { enabled: true, speed: 800 },
      },
      dataLabels: {
        enabled: true,
        style: { colors: ['#fff'], fontSize: '12px' },
      },
      colors: ['#008FFB'],
      title: {
        text: 'Heatmap de Estoque - Picking Positions',
        style: { color: '#ffffff', fontSize: '16px' },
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
              { from: 0, to: 0, name: 'Vazio', color: '#6BCF7F' },
              { from: 1, to: 20, name: 'Baixo Estoque', color: '#FFD93D' },
              { from: 30, to: 50, name: 'Estoque Médio', color: '#ffa83d' },
              { from: 50, to: 60, name: 'Estoque Alto', color: '#FF6B6B' },
              { from: 70, to: 72, name: 'Estoque Muito Alto', color: '#bb2727' },
            ],
          },
        },
      },
      stroke: { width: 2, colors: ['#ffffff'] },
      grid: {
        padding: { right: 30, left: 30, top: 20, bottom: 20 },
        borderColor: '#ffffff',
        strokeDashArray: 0,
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
              <div style="color: #fff; margin-bottom: 5px;">${nivel}</div>
              <div style="color: #00ff00; font-size: 14px;">Quantidade: ${quantidade}</div>
            </div>`;
        },
      },
      xaxis: {
        type: 'category',
        labels: { style: { colors: '#ffffff', fontSize: '11px' } },
        title: { text: 'Blocos', style: { color: '#ffffff' } },
      },
      yaxis: {
        labels: { style: { colors: '#ffffff', fontSize: '11px' } },
        title: { text: 'Níveis', style: { color: '#ffffff' } },
      },
      legend: {
        position: 'bottom',
        labels: { colors: '#ffffff' },
        formatter: (seriesName: string) => `Rua: ${seriesName}`,
      },
    });
  };

  // Processa os dados do estoque para o formato do heatmap
  const processEstoqueData = (data: any[]) => {
    const niveis: { [key: string]: { x: string; y: number }[] } = {};

    data.forEach((item) => {
      const nivel = `Nível ${item.nivel}`;
      const bloco = `Bloco ${item.bloco}`;
      const quantidade = item.qtd || 0;

      if (!niveis[nivel]) niveis[nivel] = [];
      niveis[nivel].push({ x: bloco, y: quantidade });
    });

    return Object.keys(niveis).map((nivel) => ({
      name: nivel,
      data: niveis[nivel],
    }));
  };

  // Carrega os dados do estoque
  const loadEstoqueData = async () => {
    const { empresa, filial, armazem, codigo } = form;

    if (!empresa || !filial || !armazem) {
      addNotification('warning', 'Atenção', 'Preencha os campos obrigatórios: Empresa, Filial e Armazém.');
      return;
    }

    try {
      const response = await apiClient.get(
        `/relatorio_estoque/saldo_estoque/?empresa=${empresa}&filial=${filial}&armazem=${armazem}&codigo=${codigo}`
      );

      const data = response.data.results || [];
      const processedData = processEstoqueData(data);
      setHeatmapData(processedData);
      initChart(processedData);
    } catch (error) {
      console.error('Erro ao carregar dados de estoque:', error);
      addNotification('danger', 'Erro', 'Erro ao carregar dados de estoque.');
    }
  };

  // Exporta os dados para Excel
  const exportToExcel = () => {
    if (!heatmapData || heatmapData.length === 0) {
      addNotification('warning', 'Atenção', 'Nenhum dado disponível para exportação.');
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
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Heatmap Estoque');

    XLSX.writeFile(workbook, 'heatmap_estoque.xlsx');
  };

  return (
    <div style={{ padding: '2rem', background: '#f7f9fb', minHeight: '100vh' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem', color: '#333' }}>
        Plano de Inventário
      </h1>

      {/* Formulário */}
      <div style={{ display: 'flex', gap: '1rem', marginBottom: '2rem', flexWrap: 'wrap' }}>
        <InputForm
                  label="Empresa"
                  name="empresa"
                  value={form.empresa}
                  onChange={handleChange}
                  maxLength={2} placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined} onSearch={undefined}        />
        <InputForm
                  label="Filial"
                  name="filial"
                  value={form.filial}
                  onChange={handleChange}
                  maxLength={4} placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined} onSearch={undefined}        />
        <InputForm
                  label="Armazém"
                  name="armazem"
                  value={form.armazem}
                  onChange={handleChange}
                  maxLength={5} placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined} onSearch={undefined}        />
        <InputForm
                  label="Código"
                  name="codigo"
                  value={form.codigo}
                  onChange={handleChange}
                  maxLength={10} placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined} onSearch={undefined}        />
        <BotaoPadrao label="Carregar Dados" onClick={loadEstoqueData} />
        <BotaoPadrao label="Exportar para Excel" onClick={exportToExcel} />
      </div>

      {/* Heatmap */}
      <div style={{ background: '#fff', borderRadius: '8px', padding: '1rem', boxShadow: '0 2px 8px #0001' }}>
        {chartOptions && (
          <Chart options={chartOptions} series={chartOptions.series} type="heatmap" height={600} />
        )}
      </div>
    </div>
  );
};

export default InvPlano;
