'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from "@/utils/auth";

export default function ConsultaProduto() {
  const { tema } = useTheme();
  const isEscuro = tema === 'escuro';
  const router = useRouter();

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

  const [armazenDe, setArmazenDe] = useState('');
  const [armazenAte, setArmazenAte] = useState('');
  const [produto, setProduto] = useState('');
  const [codigoBarras, setCodigoBarras] = useState('');
  const [descricao, setDescricao] = useState('');

  const handleConsulta = () => {
    const filtros = {
      armazenDe,
      armazenAte,
      produto,
      codigoBarras,
      descricao
    };

    alert(`🔍 Consultando com os filtros:\n${JSON.stringify(filtros, null, 2)}`);
  };

  const handleExcel = () => {
    alert('📁 Gerando Excel...');
    // Aqui você pode colocar lógica de exportação, como chamada de API para gerar o arquivo.
  };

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

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
        gap: '1rem'
      }}>
        <input
          type="text"
          placeholder="Armazém De"
          value={armazenDe}
          onChange={(e) => setArmazenDe(e.target.value)}
          style={inputStyle(isEscuro)}
        />
        <input
          type="text"
          placeholder="Armazém Até"
          value={armazenAte}
          onChange={(e) => setArmazenAte(e.target.value)}
          style={inputStyle(isEscuro)}
        />
        <input
          type="text"
          placeholder="Produto"
          value={produto}
          onChange={(e) => setProduto(e.target.value)}
          style={inputStyle(isEscuro)}
        />
        <input
          type="text"
          placeholder="Código de Barras"
          value={codigoBarras}
          onChange={(e) => setCodigoBarras(e.target.value)}
          style={inputStyle(isEscuro)}
        />
        <input
          type="text"
          placeholder="Descrição"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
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

const inputStyle = (isEscuro) => ({
  padding: '0.75rem 1rem',
  borderRadius: '0.5rem',
  border: '1px solid #3f3f46',
  backgroundColor: isEscuro ? '#27272a' : '#fff',
  color: isEscuro ? 'white' : 'black',
  outline: 'none',
});

const buttonStyle = (bgColor, isEscuro) => ({
  backgroundColor: bgColor,
  color: 'white',
  padding: '0.75rem 1.5rem',
  border: 'none',
  borderRadius: '0.5rem',
  cursor: 'pointer',
  fontWeight: 'bold',
  boxShadow: isEscuro ? '0 0 6px rgba(255,255,255,0.3)' : '0 0 6px rgba(0,0,0,0.1)',
});
