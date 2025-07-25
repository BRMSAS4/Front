'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from "@/utils/auth";
import * as XLSX from 'xlsx';

import InputForm from '@/components/InputForm';
import BotaoPadrao from '@/components/BotaoPadrao';

export default function Relatorio() {
  const { tema } = useTheme();
  const isEscuro = tema === 'escuro';
  const router = useRouter();

  const [empresa, setEmpresa] = useState('');
  const [filial, setFilial] = useState('');
  const [uz, setUz] = useState('');
  const [dados, setDados] = useState([]);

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

  const handleConsulta = async () => {
    const filtros = { empresa, filial, uz };
    alert(`🔍 Consultando com os filtros:\n${JSON.stringify(filtros, null, 2)}`);

    try {
      const token = localStorage.getItem("accessToken");
      const url = `http://159.65.242.223:8003/api/v1/uz/saldo/?empresa=${empresa}&filial=${filial}&uz=2`;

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
      setDados(data);
      console.log('🔎 Resultado da API:', data);
      alert(`Consulta feita com sucesso! Veja o console.`);
    } catch (error) {
      console.error('Erro ao consultar API:', error);
      alert('Erro ao consultar API. Veja o console para detalhes.');
    }
  };

  const exportarParaExcel = () => {
    if (dados.length === 0) {
      alert('Nenhum dado disponível para exportar.');
      return;
    }

    const planilha = XLSX.utils.json_to_sheet(dados);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, planilha, 'Relatório');
    XLSX.writeFile(workbook, `relatorio_${empresa}_${filial}_${uz}.xlsx`);
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    handleConsulta();
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        padding: '2rem',
        gap: '1rem',
        overflow: 'auto',
        //backgroundColor: isEscuro ? '#1a1a1a' : '#f4f4f5',
        color: isEscuro ? 'white' : '#1a1a1a',
      }}
    >
      <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', textAlign: 'center' }}>
        📊 Relatório
      </h1>

      <p style={{ textAlign: 'center' }}>
        Em breve: área de visualização de dados, gráficos e exportação de relatórios.
      </p>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <InputForm
          label="Empresa"
          name="empresa"
          value={empresa}
          onChange={(e) => setEmpresa(e.target.value)}
          isEscuro={isEscuro}
        />
        <InputForm
          label="Filial"
          name="filial"
          value={filial}
          onChange={(e) => setFilial(e.target.value)}
          isEscuro={isEscuro}
        />
        <InputForm
          label="Uz"
          name="uz"
          value={uz}
          onChange={(e) => setUz(e.target.value)}
          isEscuro={isEscuro}
        />
      </div>

      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
        <BotaoPadrao type="submit" label="Consultar" />
        <BotaoPadrao type="button" label="Exportar Excel" onClick={exportarParaExcel} />
      </div>

      {dados.length > 0 && (
        <div style={{ marginTop: '2rem', overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              backgroundColor: isEscuro ? '#27272a' : '#fff',
              color: isEscuro ? 'white' : '#1a1a1a',
            }}
          >
            <thead>
              <tr>
                {Object.keys(dados[0]).map((coluna, index) => (
                  <th
                    key={index}
                    style={{
                      border: '1px solid #ccc',
                      padding: '0.5rem',
                      backgroundColor: isEscuro ? '#333' : '#e5e7eb',
                    }}
                  >
                    {coluna}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {dados.map((item, index) => (
                <tr key={index}>
                  {Object.values(item).map((valor, idx) => (
                    <td
                      key={idx}
                      style={{
                        border: '1px solid #ccc',
                        padding: '0.5rem',
                        textAlign: 'left',
                      }}
                    >
                      {valor}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </form>
  );
}
