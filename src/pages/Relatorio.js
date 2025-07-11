'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from "@/utils/auth";
import * as XLSX from 'xlsx';

export default function Relatorio() {
  const { tema } = useTheme();
  const isEscuro = tema === 'escuro';
  const router = useRouter();

  const [empresa, setEmpresa] = useState('');
  const [filial, setFilial] = useState('');
  const [uz, setUz] = useState('');
  const [dados, setDados] = useState([]); // estado para armazenar os dados da API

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
    const filtros = {
      empresa,
      filial,
      uz,
    };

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
      setDados(data); // salva os dados para exportar depois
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

  const inputStyle = {
    flex: 1,
    padding: '0.5rem 1rem',
    borderRadius: '0.5rem',
    border: '1px solid #3f3f46',
    backgroundColor: isEscuro ? '#27272a' : '#fff',
    color: isEscuro ? 'white' : 'black',
    outline: 'none',
  };

  return (
    <div
      style={{
        width: '100%',
        padding: '2rem',
        backgroundColor: isEscuro ? '#1a1a1a' : '#f4f4f5',
        borderRadius: '1rem',
        color: isEscuro ? 'white' : '#1a1a1a',
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <h1 style={{ fontSize: '1.5rem', marginBottom: '1rem' }}>📊 Relatório</h1>
      </div>

      <p style={{ marginBottom: '1rem' }}>
        Em breve: área de visualização de dados, gráficos e exportação de relatórios.
      </p>

      <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>

        {/* Campo de empresa */}
        <input
          type="text"
          placeholder="Empresa"
          value={empresa}
          onChange={(e) => setEmpresa(e.target.value)}
          style={inputStyle}
        />

        {/* Campo de filial */}
        <input
          type="text"
          placeholder="Filial"
          value={filial}
          onChange={(e) => setFilial(e.target.value)}
          style={inputStyle}
        />

        {/* Campo de empresa */}
        <input
          type="text"
          placeholder="Uz"
          value={uz}
          onChange={(e) => setUz(e.target.value)}
          style={inputStyle}
        />


        {/* Botão de consulta */}
        <button
          onClick={handleConsulta}
          style={{
            backgroundColor: '#22c55e',
            color: 'white',
            padding: '0.6rem 1.2rem',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          Consultar
        </button>

        {/* Botão de exportar */}
        <button
          onClick={exportarParaExcel}
          style={{
            backgroundColor: '#3b82f6',
            color: 'white',
            padding: '0.6rem 1.2rem',
            border: 'none',
            borderRadius: '0.5rem',
            cursor: 'pointer',
            fontWeight: 'bold',
          }}
        >
          Exportar Excel
        </button>
      </div>
          {/*<h2 style={{ marginBottom: '1rem' }}>📄 Resultado</h2>*/}
      
        {dados.length > 0 && (
        <div style={{ marginTop: '2rem' }}>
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

    </div>
  );
}
