'use client';
import { useState, useEffect, FormEvent, ChangeEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import { format } from 'date-fns'
import { JSX } from 'react/jsx-runtime';
import { refreshTokenIfNeeded } from '@/services/auth';

import * as XLSX from 'xlsx'
import Link from 'next/link';
import SelectModal from '@/components/GetApi/ModalGet';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';  
import TabelaGenerica, { Coluna } from '@/components/TabelaGenerica/TabelaGenerica';

interface Dado {  
  [key: string]: string | number | boolean | null;
}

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

export default function RelCli(): JSX.Element {
  const colunasTabela: Coluna[] = [
    { chave: 'cli_empresa', titulo: 'Empresa' },
    { chave: 'cli_filial', titulo: 'Filial' },
    { chave: 'cli_codigo', titulo: 'Código Cliente' },
    { chave: 'cli_loja', titulo: 'Loja' },
    { chave: 'cli_tipo', titulo: 'Tipo' },
    { chave: 'cli_razao_social', titulo: 'Razão Social' },
    { chave: 'cli_nome_fantasia', titulo: 'Nome Fantasia' },
    { chave: 'cli_cnpj', titulo: 'Cnpj' },
    { chave: 'cli_incricao_estadual', titulo: 'Inscrição Estadual' },
    { chave: 'cli_endereco', titulo: 'Endereço' },
    { chave: 'cli_numero', titulo: 'Número' },
    { chave: 'cli_complemento', titulo: 'Complemento' },
    { chave: 'cli_cep', titulo: 'Cep' },
    { chave: 'cli_bairro', titulo: 'Bairro' },
    { chave: 'cli_municipio', titulo: 'Municipio' },
    { chave: 'cli_estado', titulo: 'Estado' },
    { chave: 'cli_observacao', titulo: 'Observação' },
    { chave: 'cli_email', titulo: 'Email' },
    { chave: 'cli_telefone', titulo: 'Telefone' },
    { chave: 'cli_ativo', titulo: 'Ativo' },
    { chave: 'cli_data_insert', titulo: 'Data Inclusão' },
    { chave: 'cli_data_update', titulo: 'Data Edição' },
  ];
  const { tema } = useTheme();
  const router = useRouter();
  const [limites, setLimites] = useState<{ [key: string]: boolean }>({});

  //const [empresa, setEmpresa] = useState<string>('');
  //const [filial, setFilial] = useState<string>('');
  const [dados, setDados] = useState<Dado[]>([]);

  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [empresa, setEmpresa] = useState<string>(empresaSelecionada);
  const [filial, setFilial] = useState<string>(filialSelecionada);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const [form, setForm] = useState({
    empresa: empresaSelecionada,
    filial: filialSelecionada
  });

  const nomesColunas: { [key: string]: string } = {
    cli_empresa:'Empresa',	
    cli_filial: 'Filial',
    cli_codigo: 'Código Cliente',
    cli_loja: 'Loja',
    cli_tipo: '	Tipo',
    cli_razao_social: 'Razão Social',
    cli_nome_fantasia: 'Nome Fantasia',
    cli_cnpj: 'Cnpj',
    cli_incricao_estadual: 'Inscrição Estadual', 
    cli_endereco: 'Endereço',
    cli_numero: 'Número',
    cli_complemento: 'Complemento',
    cli_cep: 'Cep',
    cli_bairro: 'Bairro',
    cli_municipio: 'Municipio',
    cli_estado: 'Estado',
    cli_observacao: 'Observação',
    cli_email: 'Email',
    cli_telefone: 'Telefone',
    cli_ativo: 'Ativo',
    cli_data_insert: 'Data Inclusão',
    cli_data_update: 'Data Edição',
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

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, maxLength } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: value,
    }));

    setLimites(prev => ({
        ...prev,
        [name]: maxLength !== -1 && value.length >= maxLength,
      }));
    };
    

  const handleConsulta = async () => {
    const { empresa, filial } = form;
    alert(`🔍 Consultando com os filtros:\n${JSON.stringify( form, null, 2)}`);

    const endpoint = `/cliente/?empresa=${empresa}&filial=${filial}`;
    const resultado = await apiClient.get(endpoint);

    if (!resultado.success) {
      alert(`❌ Erro na consulta: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
      return;
    }

    const json: Dado[] = resultado.data.results;

    if (!Array.isArray(json)) {
      alert('A resposta da API não é um array.');
      console.error('Resposta inesperada da API:', json);
      return;
    }

    // Mapeia os dados da API para o formato esperado pela tabela
    const dadosMapeados = json.map((item) => ({
      cli_empresa: item.empresa_codigo ?? '',
      cli_filial: item.filial_codigo ?? '',
      cli_codigo: item.codigo ?? '',
      cli_loja: item.loja ?? '',
      cli_tipo: item.tipo ?? '',
      cli_razao_social: item.razao_social ?? item.empresa_razao_social ?? '',
      cli_nome_fantasia: item.nome_fantasia ?? item.empresa_nome_fantasia ?? '',
      cli_cnpj: item.cnpj ?? '',
      cli_incricao_estadual: item.incricao_estadual ?? '',
      cli_endereco: item.endereco ?? '',
      cli_numero: item.numero ?? '',
      cli_complemento: item.complemento ?? '',
      cli_cep: item.cep ?? '',
      cli_bairro: item.bairro ?? '',
      cli_municipio: item.municipio ?? '',
      cli_estado: item.estado ?? '',
      cli_observacao: item.observacao ?? '',
      cli_email: item.email ?? '',
      cli_telefone: item.telefone ?? '',
      cli_ativo: item.ativo ?? '',
      cli_data_insert: item.data_insert ?? '',
      cli_data_update: item.data_update ?? '',
    }));

    setDados(dadosMapeados);
    console.log('🔎 Resultado da API:', dadosMapeados);
    alert('Consulta feita com sucesso!');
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
      const novoItem: { [key: string]: string | number | boolean | null } = {};
      for (const chave in item) {
        const novoNome = nomesColunas[chave] || chave;
        novoItem[novoNome] = item[chave];
      }
      return novoItem;
    });

    const planilha = XLSX.utils.json_to_sheet(dadosRenomeados);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, planilha, 'Relatório');
    XLSX.writeFile(workbook, `relatorio_${empresa}_${filial}.xlsx`);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleConsulta();
  };

  const colunas = dados.length > 0 ? Object.keys(dados[0]) : [];

  return (
    <div className="container">
      <div className="row">
        <div className="col-md-12">
          <form
            onSubmit={handleSubmit}
            style={{
              flex: 1,
              display: 'flex',
              flexDirection: 'column',
              padding: '2rem',
              gap: '1rem',
              color: '#1a1a1a',
              alignItems: 'flex-start',
            }}
          >
            <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', textAlign: 'left' }}>
              Relatório Cliente
            </h1>

            <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', justifyContent: 'flex-start' }}>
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
                    setForm({ ...form, empresa: empresa.codigo, filial: '' });
                    setShowModalEmpresa(false);
                  }}
                  onClose={() => setShowModalEmpresa(false)}
                />
              )}
              {/* Filial */}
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
                    setForm({ ...form, filial: filial.codigo });
                    setShowModalFilial(false);
                  }}
                  onClose={() => setShowModalFilial(false)}
                />
              )}
              <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', transform: 'scale(0.70)' }}>
                <BotaoPadrao type="submit" label="Consultar" onClick={undefined} />
                <BotaoPadrao type="button" label="Exportar Excel" onClick={exportarParaExcel} />
              </div>
            </div>

            <div style={{ marginTop: '2rem', overflowX: 'auto', width: '100%' }}>
              <TabelaGenerica
                colunas={colunasTabela}
                dados={dados.length > 0 ? dados : [Object.fromEntries(colunasTabela.map(col => [col.chave, '']))]}
                onEditar={async (registroEditado) => {
                  // Envia apenas os campos alterados, sem prefixo cli_
                  const registroOriginal = dados.find(d => d.cli_codigo === registroEditado.cli_codigo);
                  const dadosPatch: any = {};
                  Object.keys(registroEditado).forEach((key) => {
                    if (!registroOriginal) return;
                    if (registroEditado[key] !== registroOriginal[key]) {
                      const nomeCampo = key.startsWith('cli_') ? key.replace('cli_', '') : key;
                      dadosPatch[nomeCampo] = registroEditado[key];
                    }
                  });
                  try {
                    const codigo = registroEditado.cli_codigo;
                    const empresa = registroEditado.cli_empresa;
                    const filial = registroEditado.cli_filial;
                    const endpoint = `/cliente/${codigo}/?empresa=${empresa}&filial=${filial}`;
                    console.log('Enviando PATCH para', endpoint, dadosPatch);
                    const result = await apiClient.patch(endpoint, dadosPatch);
                    console.log('Resposta do PATCH:', result);
                    if (result.success) {
                      alert('Alteração enviada com sucesso!');
                    } else {
                      alert('Erro ao enviar alteração: ' + (result?.error || 'Erro desconhecido'));
                    }
                  } catch (err) {
                    console.log('Erro inesperado ao enviar alteração:', err);
                    alert('Erro inesperado ao enviar alteração.');
                  }
                }}
                onDeletar={async (registro) => {
                  const codigo = registro.cli_codigo;
                  if (!window.confirm('Tem certeza que deseja excluir este cliente?')) return;
                  try {
                    const endpoint = `/cliente/${codigo}`;
                    console.log('Enviando DELETE para', endpoint);
                    const result = await apiClient.delete(endpoint);
                    console.log('Resposta do DELETE:', result);
                    if (result.success) {
                      alert('Cliente excluído com sucesso!');
                      // Atualiza a tabela removendo o registro excluído
                      setDados(prev => prev.filter(d => d.cli_codigo !== codigo));
                    } else {
                      alert('Erro ao excluir: ' + (result?.error || 'Erro desconhecido'));
                    }
                  } catch (err) {
                    console.log('Erro inesperado ao excluir:', err);
                    alert('Erro inesperado ao excluir.');
                  }
                }}
                camposNaoEditaveis={['cli_empresa', 'cli_filial', 'cli_codigo']}
              />
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
