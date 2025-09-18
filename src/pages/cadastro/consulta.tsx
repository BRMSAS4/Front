'use client';
import { useState, useEffect, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from '@/services/auth';
import { JSX } from 'react/jsx-runtime';
import { apiClient } from '@/services/api/apiClient';


export default function ConsultaProduto(): JSX.Element {
  const { tema } = useTheme();
  const isEscuro = tema === 'escuro';
  const router = useRouter();

  const [armazenDe, setArmazenDe] = useState<string>('');
  const [armazenAte, setArmazenAte] = useState<string>('');
  const [produto, setProduto] = useState<string>('');
  const [codigoBarras, setCodigoBarras] = useState<string>('');
  const [descricao, setDescricao] = useState<string>('');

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

  const handleConsulta = (): void => {
    const filtros = {
      armazenDe,
      armazenAte,
      produto,
      codigoBarras,
      descricao
    };

    alert(`🔍 Consultando com os filtros:\n${JSON.stringify(filtros, null, 2)}`);
  };

  const handleExcel = (): void => {
    alert('📁 Gerando Excel...');
    // lógica de exportação
  };

  const handleChange =
    (setter: React.Dispatch<React.SetStateAction<string>>) =>
    (e: ChangeEvent<HTMLInputElement>) => {
      setter(e.target.value);
    };
    
  const inputStyle = (isEscuro: boolean): React.CSSProperties => ({
    padding: '0.75rem 1rem',
    borderRadius: '0.5rem',
    border: '1px solid #3f3f46',
    backgroundColor: isEscuro ? '#27272a' : '#fff',
    color: isEscuro ? 'white' : 'black',
    outline: 'none',
  });

  const buttonStyle = (bgColor: string, isEscuro: boolean): React.CSSProperties => ({
    backgroundColor: bgColor,
    color: 'white',
    padding: '0.75rem 1.5rem',
    border: 'none',
    borderRadius: '0.5rem',
    cursor: 'pointer',
    fontWeight: 'bold',
    boxShadow: isEscuro ? '0 0 6px rgba(255,255,255,0.3)' : '0 0 6px rgba(0,0,0,0.1)',
  });

  return (
    <div
      style={{
        width: '100%',
        padding: '2rem',
        backgroundColor: isEscuro ? '#1a1a1a' : '#f4f4f5',
        borderRadius: '1rem',
        color: isEscuro ? 'white' : '#1a1a1a',
        display: 'flex',
        flexDirection: 'column',
        gap: '1.5rem'
      }}
    >
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Consulta de Produtos</h2>

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
          gap: '1rem'
        }}
      >
        <input
          type="text"
          placeholder="Armazém De"
          value={armazenDe}
          onChange={handleChange(setArmazenDe)}
          style={inputStyle(isEscuro)}
        />
        <input
          type="text"
          placeholder="Armazém Até"
          value={armazenAte}
          onChange={handleChange(setArmazenAte)}
          style={inputStyle(isEscuro)}
        />
        <input
          type="text"
          placeholder="Produto"
          value={produto}
          onChange={handleChange(setProduto)}
          style={inputStyle(isEscuro)}
        />
        <input
          type="text"
          placeholder="Código de Barras"
          value={codigoBarras}
          onChange={handleChange(setCodigoBarras)}
          style={inputStyle(isEscuro)}
        />
        <input
          type="text"
          placeholder="Descrição"
          value={descricao}
          onChange={handleChange(setDescricao)}
          style={inputStyle(isEscuro)}
        />
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
        <button onClick={handleConsulta} style={buttonStyle('#3b82f6', isEscuro)}>
          🔍 Consultar
        </button>
        <button onClick={handleExcel} style={buttonStyle('#10b981', isEscuro)}>
          📁 Gerar Excel
        </button>
      </div>
    </div>
  );
}


