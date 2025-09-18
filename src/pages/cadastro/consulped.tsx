'use client';
import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { format } from 'date-fns';
import { Button } from 'react-bootstrap';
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
    status: 'Status',
  };
      
    const finalizarPedido = async () => {
      if (!form.empresa || !form.filial || !notaFiscal) {
        alert('Preencha Empresa, Filial e Nota Fiscal para finalizar.');
        return;
      }

      try {
        const token = localStorage.getItem('accessToken');

        // Busca o pedido 
        const responseBusca = await fetch(`http://159.65.242.223:8003/api/v1/recebimento/?empresa=${form.empresa}&filial=${form.filial}&nota_fiscal=${notaFiscal}`, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const json = await responseBusca.json();

        if (!Array.isArray(json.results) || json.results.length === 0) {
          alert('❌ Pedido não encontrado com os filtros informados.');
          return;
        }

        //PATCH
        const responsePatch = await fetch(
          `http://159.65.242.223:8003/api/v1/recebimento/${notaFiscal}/?empresa=${form.empresa}&filial=${form.filial}`,
          {
            method: 'PATCH',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ status: 'FINALIZADO' }),
          }
        );

        const data = await responsePatch.json();
        console.log(data)
        if (responsePatch.ok) {
          alert('✅ Pedido finalizado com sucesso!');
          console.log('Resposta da finalização:', data);
          handleConsulta(false); // atualiza a tabela
        } else {
          alert(`❌ Erro ao finalizar pedido: ${data.message || 'Verifique os dados.'}`);
          console.error('Erro na finalização:', data);
        }
      } catch (error) {
        console.error('Erro inesperado:', error);
        alert('❌ Erro inesperado ao finalizar o pedido.');
      }
    };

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
        console.error('Resposta inesperada:', json);
        return;
      }

      const dadosFormatados: Dado[] = json.results.flatMap((item: any) =>
        item.itens.map((_: any) => ({
          codigo: item.codigo,
          nota_fiscal: item.nota_fiscal,
          status: item.status,
        }))
      );

      const dadosFiltrados = dadosFormatados.filter((dado) => {
        return notaFiscal.trim() === '' || dado.nota_fiscal.includes(notaFiscal.trim());
      });

      setDados(dadosFiltrados);

      if (mostrarAlert) alert('Consulta feita com sucesso!');
    } catch (error) {
      console.error('Erro ao consultar API:', error);
      if (mostrarAlert) alert('Erro ao consultar API. Veja o console para detalhes.');
    }
  };

  const formatarData = (data: string): string => {
    const parsedDate = new Date(data);
    if (isNaN(parsedDate.getTime())) return data;
    return format(parsedDate, 'dd/MM/yyyy HH:mm');
  };

  const exportarParaExcel = () => {
    if (dados.length === 0) {
      alert('Nenhum dado disponível para exportar.');
      return;
    }

    const dadosRenomeados = dados.map((item) => {
      const novoItem: { [key: string]: string } = {};
      (Object.keys(item) as (keyof Dado)[]).forEach((chave) => {
        const novoNome = nomesColunas[chave] || chave;
        novoItem[novoNome] = item[chave];
      });
      return novoItem;
    });

    const planilha = XLSX.utils.json_to_sheet(dadosRenomeados);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, planilha, 'Relatório');
    XLSX.writeFile(workbook, `relatorio_${form.empresa}_${form.filial}.xlsx`);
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
      <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>
        Finalização Pedido Recebimento
      </h1>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <InputForm
          label="Empresa"
          name="empresa"
          value={form.empresa}
          onChange={handleChange}
          maxLength={2}
          onSearch={() => setShowModalEmpresa(true)} flex={undefined}        />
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
          } } flex={undefined}        />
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
          onChange={(e: ChangeEvent<HTMLInputElement>) => setNotaFiscal(e.target.value)} flex={undefined} maxLength={undefined} onSearch={undefined}        />

        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', transform: 'scale(0.70)' }}>
          <BotaoPadrao type="submit" label="Consultar" onClick={undefined} />
          <Button type="button" className="btn btn-danger" onClick={finalizarPedido}>
            Finalizar Pedido
          </Button>
        </div>
      </div>

      {/* Tabela */}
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
              {Object.keys(nomesColunas).map((coluna, index) => (
                <th
                  key={index}
                  style={{
                    border: '1px solid #ccc',
                    padding: '0.5rem',
                    backgroundColor: '#00ffff',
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
                        border: '1px solid #ccc',
                        padding: '0.5rem',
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
                {Object.keys(nomesColunas).map((_, idx) => (
                  <td
                    key={idx}
                    style={{
                      border: '1px solid #ccc',
                      padding: '0.5rem',
                      height: '2rem',
                    }}
                  >
                    &nbsp;
                  </td>
                ))}
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </form>
  );
}
