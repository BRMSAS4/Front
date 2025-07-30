'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from "@/utils/auth";
import { useRouter } from 'next/router';
import * as XLSX from 'xlsx';

interface DadoGenerico {
  [key: string]: any;
}

export default function CadTeste() {
  const { tema } = useTheme();
  const isEscuro = tema === 'escuro';
  const router = useRouter();

  const [pedido, setPedido] = useState<string>('');
  const [dados, setDados] = useState<DadoGenerico[]>([]);

  useEffect(() => {
    const validarToken = async () => {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        alert("Sessão expirada. Faça login novamente.");
        router.push('/');
      }
    };
    validarToken();
  }, [router]);

  const handleConsulta = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    alert(`🔍 Consultando Pedido: ${pedido}`);

    try {
      const token = localStorage.getItem("accessToken");
      const url = `http://159.65.242.223:8003/api/v1/recebimento/?pedido=${pedido}`;

      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
      });

      if (!response.ok) {
        alert(`Erro na consulta: ${response.status}`);
        return;
      }

      const data = await response.json();
      console.log("🔎 Dados recebidos:", data);

      if (Array.isArray(data)) {
        setDados(data);
      } else if (data.results && Array.isArray(data.results)) {
        setDados(data.results);
      } else {
        setDados([data]);
      }

      alert('Consulta realizada com sucesso!');
    } catch (error) {
      console.error('Erro ao consultar API:', error);
      alert('Erro ao consultar API.');
    }
  };

  const exportarParaExcel = () => {
    if (!dados || dados.length === 0) {
      alert('Nenhum dado disponível para exportar.');
      return;
    }

    const dadosExportar = dados.map((item) => {
      const obj: DadoGenerico = {};
      for (const chave in item) {
        obj[chave] = typeof item[chave] === 'object' ? JSON.stringify(item[chave]) : item[chave];
      }
      return obj;
    });

    const planilha = XLSX.utils.json_to_sheet(dadosExportar);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, planilha, 'Relatório');
    XLSX.writeFile(workbook, `relatorio_pedido_${pedido}.xlsx`);
  };

  return (
    <form
      onSubmit={handleConsulta}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        width: '100%',
        maxWidth: '500px',
        margin: '0 auto',
      }}
    >
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Filtro de Pedido / NF</h2>

      <div>
        <label htmlFor="pedido" style={{ marginBottom: '0.5rem', display: 'block' }}>
          Número do Pedido
        </label>
        <input
          type="text"
          id="pedido"
          value={pedido}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setPedido(e.target.value)}
          style={{
            width: '100%',
            padding: '0.5rem',
            borderRadius: '0.5rem',
            backgroundColor: isEscuro ? '#1a1a1a' : '#fff',
            color: isEscuro ? '#fff' : '#000',
            border: '1px solid #ccc',
          }}
        />
      </div>

      <button
        type="submit"
        style={{
          backgroundColor: '#1e40af',
          color: '#fff',
          padding: '0.75rem',
          borderRadius: '0.5rem',
          border: 'none',
          fontWeight: 'bold',
          cursor: 'pointer',
        }}
      >
        Filtrar
      </button>

      <button
        type="button"
        onClick={exportarParaExcel}
        style={{
          backgroundColor: '#16a34a',
          color: '#fff',
          padding: '0.75rem',
          borderRadius: '0.5rem',
          border: 'none',
          fontWeight: 'bold',
          cursor: 'pointer',
        }}
      >
        Exportar Excel
      </button>
    </form>
  );
}
