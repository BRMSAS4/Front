'use client';
import { useState, useEffect, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from '@/utils/auth';
import * as XLSX from 'xlsx';

import InputForm from '@/components/InputForm';
import BotaoPadrao from '@/components/BotaoPadrao';
import { JSX } from 'react/jsx-runtime';

interface Dado {
  [key: string]: string | number | boolean | null;
}

export default function Relatorio(): JSX.Element {
  const { tema } = useTheme();
  // const isEscuro = tema === 'escuro';
  const router = useRouter();

  const [empresa, setEmpresa] = useState<string>('');
  const [filial, setFilial] = useState<string>('');
  const [uz, setUz] = useState<string>('');
  const [dados, setDados] = useState<Dado[]>([]);

  useEffect(() => {
    const validarToken = async () => {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        alert('Sessão expirada. Faça login novamente.');
        router.push('/');
      }
    };
    validarToken();
  }, [router]);

  const handleConsulta = async () => {
    const filtros = { empresa, filial, uz };
    alert(`🔍 Consultando com os filtros:\n${JSON.stringify(filtros, null, 2)}`);

    try {
      const token = localStorage.getItem('accessToken');
      const url = `http://159.65.242.223:8003/api/v1/uz/saldo/?empresa=${empresa}&filial=${filial}&uz=${uz}`;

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

      const data: Dado[] = await response.json();
      setDados(data);
      console.log('🔎 Resultado da API:', data);
      alert('Consulta feita com sucesso! Veja o console.');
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

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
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
        color: '#1a1a1a',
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
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setEmpresa(e.target.value)} isEscuro={undefined} flex={undefined} maxLength={undefined}        />
        <InputForm
          label="Filial"
          name="filial"
          value={filial}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setFilial(e.target.value)} isEscuro={undefined} flex={undefined} maxLength={undefined}        />
        <InputForm
          label="Uz"
          name="uz"
          value={uz}
          onChange={(e: React.ChangeEvent<HTMLInputElement>) => setUz(e.target.value)} isEscuro={undefined} flex={undefined} maxLength={undefined}        />
      </div>

      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end' }}>
        <BotaoPadrao type="submit" label="Consultar" onClick={undefined} />
        <BotaoPadrao type="button" label="Exportar Excel" onClick={exportarParaExcel} />
      </div>

      {dados.length > 0 && (
        <div style={{ marginTop: '2rem', overflowX: 'auto' }}>
          <table
            style={{
              width: '100%',
              borderCollapse: 'collapse',
              backgroundColor: '#fff',
              color: '#1a1a1a',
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
                      backgroundColor: '#e5e7eb',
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
                      {String(valor)}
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
