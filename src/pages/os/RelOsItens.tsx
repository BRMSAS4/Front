'use client';
import { SetStateAction, useState, useEffect } from 'react';
import { apiClient } from '@/services/api/apiClient';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import SelectModal from '@/components/GetApi/ModalGet';
import { useUserContext } from '@/contexts/UserContext';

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

interface Empresa {
  codigo: string;
  nome_fantasia: string;
}

interface Filial {
  codigo: string;
  nome_fantasia: string;
}
export default function RelOsItens() {
  const { empresaSelecionada, filialSelecionada } = useUserContext();

  // Inicializa empresa/filial do contexto
  const [empresa, setEmpresa] = useState(empresaSelecionada || '');
  const [filial, setFilial] = useState(filialSelecionada || '');
  const [codigoOS, setCodigoOS] = useState('');
  const [cabecalhos, setCabecalhos] = useState<OSCabecalho[]>([]);
  const [itens, setItens] = useState<OSItem[]>([]);
  const [cabecalhoSelecionado, setCabecalhoSelecionado] = useState<OSCabecalho | null>(null);
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  // Preenche empresa e filial se vierem do contexto
  useEffect(() => {
    setEmpresa(empresaSelecionada || '');
    setFilial(filialSelecionada || '');
  }, [empresaSelecionada, filialSelecionada]);

  // Dispara a consulta automaticamente quando empresa e filial estão preenchidos
  useEffect(() => {
    if (empresa && filial) {
      consultarCabecalhos();
    }
  }, [empresa, filial]);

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
    if (codigoOS) {
      setCabecalhos([resultado.data]);
    } else {
      setCabecalhos(resultado.data.results || []);
    }
    setItens([]);
    setCabecalhoSelecionado(null);
  };

  // Quando clicar em "Ver Itens", mostra só a OS selecionada
  const consultarItens = async (cabecalho: OSCabecalho) => {
    const endpoint = `/ordem-separacao/${cabecalho.codigo}/com_itens/?empresa=${cabecalho.empresa_codigo}&filial=${cabecalho.filial_codigo}`;
    const resultado = await apiClient.get(endpoint);
    if (!resultado.success) {
      alert('Erro ao consultar itens: ' + resultado.error);
      return;
    }
    setItens(resultado.data.reservas || []);
    setCabecalhoSelecionado(cabecalho);
    // Se não for consulta por código específico, mostra só a OS selecionada
    if (!codigoOS) {
      setCabecalhos([cabecalho]);
    }
    setTimeout(() => {
      const el = document.getElementById('tabela-itens-os');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 100);
  };

  // Ao fechar, recarrega todas as OS se não for consulta específica
  const fecharItens = async () => {
    setCabecalhoSelecionado(null);
    setItens([]);
    if (!codigoOS) {
      await consultarCabecalhos();
    }
  };

  // Função para formatar data apenas dia/mês/ano
  function formatarData(data: string) {
    if (!data) return '';
    const d = new Date(data);
    if (isNaN(d.getTime())) return data;
    const dia = String(d.getDate()).padStart(2, '0');
    const mes = String(d.getMonth() + 1).padStart(2, '0');
    const ano = d.getFullYear();
    return `${dia}/${mes}/${ano}`;
  }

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
          color: '#050505',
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
        <InputForm
          label="Empresa"
          name="empresa"
          value={empresa}
          onChange={e => setEmpresa(e.target.value)}
          maxLength={2}
          flex={undefined}
          onSearch={() => setShowModalEmpresa(true)}
          tipoBotao="dropdown" // força o botão de busca como dropdown
        />
        {/* O SelectModal precisa estar fora do InputForm e renderizado no final do JSX */}
        <InputForm
          label="Filial"
          name="filial"
          value={filial}
          onChange={e => setFilial(e.target.value)}
          maxLength={4}
          flex={undefined}
          onSearch={() => {
            if (!empresa) {
              alert('Selecione primeiro uma empresa!');
              return;
            }
            setShowModalFilial(true);
          }}
          tipoBotao="dropdown"
        />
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
                <tr
                  key={cab.id}
                  style={{
                    background: cabecalhoSelecionado?.id === cab.id ? '#0d47a1' : '#fff',
                    color: cabecalhoSelecionado?.id === cab.id ? '#fff' : undefined,
                    transition: 'background 0.2s'
                  }}
                >
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.codigo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.empresa_codigo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.filial_codigo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.armazem_codigo}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.status}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{cab.ativo ? 'Sim' : 'Não'}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{formatarData(cab.data_insert)}</td>
                  <td style={{ padding: '8px', border: '1px solid #b0bec5' }}>{formatarData(cab.data_update)}</td>
                  <td style={{
                    padding: '8px',
                    border: '1px solid #b0bec5',
                    textAlign: 'center'
                  }}>
                    <BotaoPadrao type="button" label="Ver Itens" onClick={() => consultarItens(cab)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Tabela de itens abaixo da tabela principal, não como modal */}
      {cabecalhoSelecionado && (
        <div id="tabela-itens-os" style={{ background: '#fff', borderRadius: 8, boxShadow: '0 2px 8px #0001', padding: '1rem', marginBottom: '2rem' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ fontWeight: 'bold', marginBottom: '1rem', color: '#1976d2', fontSize: '1.2rem' }}>
              Itens da OS- {cabecalhoSelecionado.codigo}
            </h2>
            <BotaoPadrao
              type="button"
              label="X"
              onClick={fecharItens}
              tipo="vermelho"
              style={{
                minWidth: '20px',
                height: '15',
                fontSize: '1.1rem',
                padding: '0 8px',
                borderRadius: '40%',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            />
          </div>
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
      {showModalEmpresa && (
        <SelectModal
          title="Selecionar Empresa"
          url="http://159.65.242.223:8003/api/v1/empresa/"
          displayField={(item: Empresa) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(empresaObj: Empresa) => {
            setEmpresa(empresaObj.codigo);
            setFilial('');
            setShowModalEmpresa(false);
          }}
          onClose={() => setShowModalEmpresa(false)}
        />
      )}
      {showModalFilial && (
        <SelectModal
          title="Selecionar Filial"
          url={`http://159.65.242.223:8003/api/v1/filial/?empresa=${empresa}`}
          displayField={(item: Filial) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(filialObj: Filial) => {
            setFilial(filialObj.codigo);
            setShowModalFilial(false);
          }}
          onClose={() => setShowModalFilial(false)}
        />
      )}
    </div>
  );
}