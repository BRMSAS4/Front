'use client';
import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { format } from 'date-fns';
import * as XLSX from 'xlsx';

import { useUserContext } from '@/contexts/UserContext';
import { refreshTokenIfNeeded } from '@/services/auth';

import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import SelectModal from '@/components/GetApi/ModalGet';

interface Empresa {
  id: number;
  codigo: string;
  nome_fantasia: string;
}

interface Filial {
  id: number;
  codigo: string;
  nome_fantasia: string;
}

interface Dado {
  codigo: string;
  nota_fiscal: string;
  status: string;
}

interface FormData {
  empresa: string;
  filial: string;
}

export default function RelRec() {
  const { tema } = useTheme();
  const router = useRouter();

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [form, setForm] = useState<FormData>({
    empresa: '',
    filial: '',
  });

  const [notaFiscal, setNotaFiscal] = useState<string>('');
  const [dados, setDados] = useState<Dado[]>([]);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const nomesColunas: { [key: string]: string } = {
    codigo: 'Código',
    nota_fiscal: 'Nota Fiscal',
    tipo: 'Tipo',
    status: 'Status',
  };

  // Atualiza os valores de empresa e filial ao carregar a página
  useEffect(() => {
    setForm({
      empresa: empresaSelecionada || '',
      filial: filialSelecionada || '',
    });
  }, [empresaSelecionada, filialSelecionada]);

  // Dispara a consulta automaticamente quando empresa e filial estão preenchidos
  useEffect(() => {
    if (form.empresa && form.filial) {
      handleConsulta(false); // Faz a consulta sem exibir alert
    }
  }, [form.empresa, form.filial]);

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

  useEffect(() => {
    setForm({
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    });
  }, [empresaSelecionada, filialSelecionada]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleConsulta = async (mostrarAlert: boolean = true) => {
    const filtros = { empresa: form.empresa, filial: form.filial, notaFiscal };
    if (mostrarAlert) {
      alert(`🔍 Consultando com os filtros:\n${JSON.stringify(filtros, null, 2)}`);
    }

    try {
      const token = localStorage.getItem('accessToken');
      const url = `http://159.65.242.223:8003/api/v1/recebimento/?empresa=${form.empresa}&filial=${form.filial}`;

      const response = await fetch(url, {
        headers: {
          'Content-Type': 'application/json',
          Authorization: token ? `Bearer ${token}` : '',
        },
      });

      if (!response.ok) {
        if (mostrarAlert) alert(`Erro na consulta: ${response.status}`);
        return;
      }

      const json = await response.json();

      if (!Array.isArray(json.results)) {
        if (mostrarAlert) alert('A resposta da API não contém um array válido em "results".');
        return;
      }

      const dadosFormatados: Dado[] = json.results.flatMap((item: any) =>
        item.itens.map((_: any) => ({
          codigo: item.codigo,
          nota_fiscal: item.nota_fiscal,
          tipo: item.tipo,
          status: item.status,
        }))
      );

      setDados(dadosFormatados);

      if (mostrarAlert) alert('Consulta feita com sucesso!');
    } catch (error) {
      console.error('Erro ao consultar API:', error);
      if (mostrarAlert) alert('Erro ao consultar API. Veja o console para detalhes.');
    }
  };

  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        handleConsulta();
      }}
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        padding: '2rem',
        gap: '1.5rem',
        backgroundColor: '#f8f9fa',
        borderRadius: '8px',
        boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)',
      }}
    >
      <h1 style={{ fontSize: '1.8rem', fontWeight: 'bold', color: '#343a40' }}>
       Consulta de Pedido de Recebimento
      </h1>

      <div
        style={{
          display: 'flex',
          gap: '1rem',
          flexWrap: 'wrap',
          alignItems: 'flex-end', // Alinha os botões com os campos
        }}
      >
        <InputForm
          label="Empresa"
          name="empresa"
          value={form.empresa}
          onChange={handleChange}
          maxLength={2}
          onSearch={() => setShowModalEmpresa(true)}
          flex={undefined}
        />
        {showModalEmpresa && (
          <SelectModal
            title="Selecionar Empresa"
            url="http://159.65.242.223:8003/api/v1/empresa/"
            displayField={(item: Empresa) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(empresa: Empresa) => {
              setForm((prev) => ({ ...prev, empresa: empresa.codigo, filial: '' }));
              setShowModalEmpresa(false);
            }}
            onClose={() => setShowModalEmpresa(false)}
          />
        )}

        <InputForm
          label="Filial"
          name="filial"
          value={form.filial}
          onChange={handleChange}
          maxLength={4}
          onSearch={() => {
            if (!form.empresa) return alert('Selecione primeiro uma empresa!');
            setShowModalFilial(true);
          }}
          flex={undefined}
        />
        {showModalFilial && (
          <SelectModal
            title="Selecionar Filial"
            url={`http://159.65.242.223:8003/api/v1/filial/?empresa=${form.empresa}`}
            displayField={(item: Filial) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(filial: Filial) => {
              setForm((prev) => ({ ...prev, filial: filial.codigo }));
              setShowModalFilial(false);
            }}
            onClose={() => setShowModalFilial(false)}
          />
        )}

        <InputForm
          label="Nota Fiscal"
          name="notaFiscal"
          value={notaFiscal}
          onChange={(e: ChangeEvent<HTMLInputElement>) => setNotaFiscal(e.target.value)}
          flex={undefined}
          maxLength={undefined}
          onSearch={undefined}
        />

        {/* Botões na mesma linha */}
        <div
          style={{
            display: 'flex',
            gap: '0.5rem',
          }}
        >
          <BotaoPadrao label="Consultar" type="submit" onClick={undefined} tipo="verde" />
          <BotaoPadrao
            label="Cancelar"
            onClick={() => setForm({ empresa: '', filial: '' })}
            tipo="vermelho"
          />
          
          {/*<BotaoPadrao
            label="Finalizar Pedido"
            onClick={finalizarPedido}
            tipo="azul"
          />*/}
        </div>
      </div>

      <div style={{ marginTop: '2rem', overflowX: 'auto' }}>
        <table
          style={{
            width: '100%',
            borderCollapse: 'collapse',
            backgroundColor: '#fff',
            color: '#343a40',
            borderRadius: '8px',
            overflow: 'hidden',
          }}
        >
          <thead>
            <tr>
              {Object.keys(nomesColunas).map((coluna, index) => (
                <th
                  key={index}
                  style={{
                    border: '1px solid #dee2e6',
                    padding: '0.75rem',
                    backgroundColor: '#e9ecef',
                    fontWeight: 'bold',
                    textAlign: 'left',
                  }}
                >
                  {nomesColunas[coluna]}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dados.length > 0 ? (
              dados.map((item, index) => (
                <tr key={index}>
                  {Object.keys(nomesColunas).map((coluna, idx) => (
                    <td
                      key={idx}
                      style={{
                        border: '1px solid #dee2e6',
                        padding: '0.75rem',
                        textAlign: 'left',
                      }}
                    >
                      {String(item[coluna as keyof Dado] ?? '')}
                    </td>
                  ))}
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan={Object.keys(nomesColunas).length}
                  style={{
                    border: '1px solid #dee2e6',
                    padding: '0.75rem',
                    textAlign: 'center',
                    color: '#6c757d',
                  }}
                >
                  Nenhum dado encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </form>
  );
}