'use client';
import { useState } from 'react';
import { apiClient } from '@/services/api/apiClient';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';

interface OSCabecalho {
  id: number;
  empresa_codigo: string;
  filial_codigo: string;
  armazem_codigo: string;
  codigo: string;
  status: string;
  ativo: boolean;
  data_insert: string;
  data_update: string;
}

interface OSItem {
  id: number;
  produto_codigo: string;
  produto_descricao: string;
  picking_codigo: string;
  quantidade: number;
  saldo_OS: number;
  status_OS: string;
  ativo: boolean;
}

export default function RelOsItens() {
  const [empresa, setEmpresa] = useState('');
  const [filial, setFilial] = useState('');
  const [codigoOS, setCodigoOS] = useState('');
  const [cabecalhos, setCabecalhos] = useState<OSCabecalho[]>([]);
  const [itens, setItens] = useState<OSItem[]>([]);
  const [cabecalhoSelecionado, setCabecalhoSelecionado] = useState<OSCabecalho | null>(null);

  const consultarCabecalhos = async () => {
    let endpoint = '/ordem-separacao/';
    if (codigoOS) {
      endpoint += `${codigoOS}/?empresa=${empresa}&filial=${filial}`;
    } else {
      endpoint += `?empresa=${empresa}&filial=${filial}`;
    }
    const resultado = await apiClient.get(endpoint);
    if (!resultado.success) {
      alert('Erro ao consultar OS: ' + resultado.error);
      return;
    }
    // Se consultar por código, resultado.data é um objeto, senão é paginado
    if (codigoOS) {
      setCabecalhos([resultado.data]);
    } else {
      setCabecalhos(resultado.data.results || []);
    }
    setItens([]);
    setCabecalhoSelecionado(null);
  };

  const consultarItens = async (cabecalho: OSCabecalho) => {
    const endpoint = `/ordem-separacao/${cabecalho.codigo}/com_itens/?empresa=${cabecalho.empresa_codigo}&filial=${cabecalho.filial_codigo}`;
    const resultado = await apiClient.get(endpoint);
    if (!resultado.success) {
      alert('Erro ao consultar itens: ' + resultado.error);
      return;
    }
    setItens(resultado.data.reservas || []);
    setCabecalhoSelecionado(cabecalho);
  };

  return (
    <div
      style={{
        padding: '2rem',
        color: '#1a1a1a',
        background: '#f7f9fb',
        minHeight: '100vh',
        fontFamily: 'Segoe UI, Arial, sans-serif',
      }}
    >
      <h1
        style={{
          fontSize: '2rem',
          fontWeight: 'bold',
          marginBottom: '2rem',
          color: '#1976d2',
          letterSpacing: '1px',
        }}
      >
        Consulta de OS e Itens:
      </h1>
      <div
        style={{
          display: 'flex',
          gap: '1rem',
          marginBottom: '2rem',
          alignItems: 'flex-end',
          flexWrap: 'wrap',
        }}
      >
        <InputForm label="Empresa" name="empresa" value={empresa} onChange={e => setEmpresa(e.target.value)} maxLength={2} flex={undefined} onSearch={undefined} />
        <InputForm label="Filial" name="filial" value={filial} onChange={e => setFilial(e.target.value)} maxLength={4} flex={undefined} onSearch={undefined} />
        <InputForm label="Código OS" name="codigoOS" value={codigoOS} onChange={e => setCodigoOS(e.target.value)} maxLength={10} flex={undefined} onSearch={undefined} />
        <BotaoPadrao type="button" label="Consultar OS" onClick={consultarCabecalhos} />
      </div>

      {/* Tabela de cabeçalhos */}
      {cabecalhos.length > 0 && (
        <div style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px #0001', padding: '1rem', marginBottom: '2rem' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '1rem' }}>
            <thead>
              <tr style={{ background: '#e3f2fd' }}>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Código</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Empresa</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Filial</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Armazém</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Status</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Ativo</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Data Insert</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Data Update</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Ações</th>
              </tr>
            </thead>
            <tbody>
              {cabecalhos.map(cab => (
                <tr key={cab.id} style={{ background: cabecalhoSelecionado?.id === cab.id ? '#e3f2fd' : '#fff' }}>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.codigo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.empresa_codigo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.filial_codigo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.armazem_codigo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.status}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.ativo ? 'Sim' : 'Não'}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.data_insert}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.data_update}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5', textAlign: 'center' }}>
                    <BotaoPadrao type="button" label="Ver Itens" onClick={() => consultarItens(cab)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tabela de itens */}
      {cabecalhoSelecionado && (
        <div style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px #0001', padding: '1rem' }}>
          <h2 style={{ fontWeight: 'bold', marginBottom: '1rem', color: '#1976d2', fontSize: '1.2rem' }}>
            Itens da OS- {cabecalhoSelecionado.codigo}
          </h2>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '1rem' }}>
            <thead>
              <tr style={{ background: '#e3f2fd' }}>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Código Produto</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Descrição</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Picking</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Quantidade</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Saldo OS</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Status OS</th>
                <th style={{ padding: '10px', border: '1px solid #b0bec5' }}>Ativo</th>
              </tr>
            </thead>
            <tbody>
              {itens.map(item => (
                <tr key={item.id}>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{item.produto_codigo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{item.produto_descricao}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{item.picking_codigo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{item.quantidade}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{item.saldo_OS}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{item.status_OS}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{item.ativo ? 'Sim' : 'Não'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
