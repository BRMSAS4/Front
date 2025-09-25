'use client';
import { useState, useEffect, FormEvent, ChangeEvent, SetStateAction } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import { refreshTokenIfNeeded } from '@/services/auth';
import * as XLSX from 'xlsx';
import SelectModal from '@/components/GetApi/ModalGet';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import { JSX } from 'react/jsx-runtime';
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

export default function RelEnd(): JSX.Element {
  const router = useRouter();

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const [limites, setLimites] = useState<{ [key: string]: boolean }>({});
  const [dados, setDados] = useState<Dado[]>([]);

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [form, setForm] = useState({
    empresa: empresaSelecionada,
    filial: filialSelecionada,
    usuario: '',
    tipo: '',
    date: '',
  });

  const nomesColunas: { [key: string]: string } = {
    numero: 'Número da Missão',
    empresa_codigo: 'Código Empresa',
    empresa_nome_fantasia: 'Empresa',
    filial_codigo: 'Código Filial',
    filial_nome_fantasia: 'Filial',
    ordem_separacao_codigo: 'Código Ordem Separação',
    tipo: 'Tipo',
    prioridade: 'Prioridade',
    ativo: 'Ativo?',
    data_insert: 'Data de Inserção',
    data_update: 'Data de Atualização',
    usuario_username: 'Usuário',
    usuario_email: 'Email Usuário',
  };

  const colunasFixas = [
    'numero',
    'empresa_codigo',
    'empresa_nome_fantasia',
    'filial_codigo',
    'filial_nome_fantasia',
    'ordem_separacao_codigo',
    'tipo',
    'prioridade',
    'ativo',
    'data_insert',
    'data_update',
    'usuario_username',
    'usuario_email',
  ];

  const colunasTabela: Coluna[] = colunasFixas.map((chave) => ({ chave, titulo: nomesColunas[chave] || chave }));
      
  // Funções para PUT e DELETE
  const handleEditar = async (item: Dado) => {
    try {
      const usuarioParaEditar = item.usuario || item.usuario_username || form.usuario;
      const endpoint = `/missoes/${item.numero}/atribuir_usuario/`;

      if (!usuarioParaEditar) {
        // Se usuário está vazio, faz DELETE para remover o usuário da missão
        const resultado = await apiClient.delete(endpoint, {
          empresa: form.empresa,
          filial: form.filial,
        });

        console.log('Resultado do DELETE:', endpoint, {
          empresa: form.empresa,
          filial: form.filial,
        });

        if (resultado.success) {
          alert('Usuário removido da missão com sucesso!');
          handleConsulta();
        } else {
          alert('Erro ao remover usuário da missão: ' + resultado.error);
        }
        return;
      }

      // Se usuário preenchido, faz POST normalmente
      const resultado = await apiClient.post(endpoint, {
        empresa: form.empresa,
        filial: form.filial,
        usuario: usuarioParaEditar
      });

      if (resultado.success) {
        alert('Missão editada com sucesso!');
        handleConsulta();
      } else {
        alert('Erro ao editar missão: ' + resultado.error);
      }
    } catch (err) {
      alert('Erro inesperado ao editar.');
    }
  };

  const handleDeletar = async (item: Dado) => {
    if (!window.confirm('Tem certeza que deseja deletar esta missão?')) return;
    try {
      const endpoint = `/missoes/${item.id}/`;
      const resultado = await apiClient.delete(endpoint);
      if (resultado.success) {
        alert('Missão deletada com sucesso!');
        handleConsulta(); // Atualiza dados
      } else {
        alert('Erro ao deletar missão: ' + resultado.error);
      }
    } catch (err) {
      alert('Erro inesperado ao deletar.');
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

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, maxLength } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    setLimites((prev) => ({
      ...prev,
      [name]: maxLength !== -1 && value.length > maxLength,
    }));
  };

  const handleConsulta = async () => {
    const { empresa, filial, usuario, tipo, date } = form;
    if (!empresa || !filial) {
      alert('Preencha todos os campos antes de consultar.');
      return;
    }

    const endpoint = `/missoes/?empresa=${empresa}&filial=${filial}&prioridade=1,2&com_itens=true`;
    const resultado = await apiClient.get(endpoint);
    console.log('🔍 Requisição para:', endpoint);

    if (!resultado.success) {
      alert(`❌ Erro na consulta: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
      return;
    }

    const json: Dado[] = resultado.data?.results;

    if (!Array.isArray(json)) {
      alert('A resposta da API não é um array em "results".');
      console.error('Resposta inesperada da API:', resultado.data);
      return;
    }

    // Extrai separações de cada missão e achata o array
    const separacoesAchatadas = json.flatMap((missao) => {
      if (missao.separacoes && Array.isArray(missao.separacoes)) {
        return missao.separacoes.map((sep: any) => ({
          numero: sep.missao_numero,
          empresa_codigo: sep.empresa_codigo,
          empresa_nome_fantasia: sep.empresa_nome_fantasia,
          filial_codigo: sep.filial_codigo,
          filial_nome_fantasia: sep.filial_nome_fantasia,
          ordem_separacao_codigo: sep.ordem_separacao_codigo,
          tipo: sep.tipo,
          prioridade: sep.prioridade,
          ativo: sep.ativo,
          data_insert: sep.data_insert,
          data_update: sep.data_update,
          usuario_username: sep.usuario_username,
          usuario_email: sep.usuario_email,
        }));
      }
      return [];
    });

    if (separacoesAchatadas.length === 0) {
      alert('Nenhuma separação encontrada nas missões retornadas.');
    }

    setDados(separacoesAchatadas);
    console.log('🔎 Separações extraídas:', separacoesAchatadas);
    //alert('Consulta feita com sucesso!');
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
    XLSX.writeFile(workbook, `missoes_${form.empresa}_${form.filial}.xlsx`);
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleConsulta();
  };

  // Form UI e tabela render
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
        Relatório de Missões
      </h1>

      <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
        <InputForm
          label="Empresa"
          name="empresa"
          value={form.empresa}
          onChange={handleChange}
          maxLength={2}
          onSearch={() => setShowModalEmpresa(true)} flex={undefined}        />
        {limites.empresa && (
          <p className="text-red-600 text-sm">Limite de 2 caracteres atingido!</p>
        )}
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
              setForm({ ...form, filial: filial.codigo });
              setShowModalFilial(false);
            }}
            onClose={() => setShowModalFilial(false)}
          />
        )}

      <InputForm
        label="Usuário"
        name="usuario"
        value={form.usuario}
        onChange={handleChange}
        maxLength={20}
        flex={undefined}
        onSearch={undefined}
      />

          <InputForm
          label="Tipo"
          name="tipo"
          value={form.tipo}
          onChange={handleChange}
          maxLength={10} flex={undefined} onSearch={undefined}            //onSearch={() => setShowModalEmpresa(true)} flex={undefined}       
           />

          <InputForm
          label="Data"
          name="data"
          value={form.date}
          onChange={handleChange}
          maxLength={10} flex={undefined} onSearch={undefined}            //onSearch={() => }        
          /> 

        <div
          style={{
            display: 'flex',
            gap: '1rem',
            justifyContent: 'flex-end',
            transform: 'scale(0.7)',
          }}
        >
          <BotaoPadrao type="submit" label="Consultar" onClick={undefined} />
          <BotaoPadrao type="button" label="Exportar Excel" onClick={exportarParaExcel} />
        </div>
      </div>

      <div style={{ marginTop: '2rem', overflowX: 'auto' }}>
        <TabelaGenerica
          colunas={colunasTabela}
          dados={dados}
          onEditar={handleEditar}
          onDeletar={handleDeletar}
          camposNaoEditaveis={['data_insert', 'data_update', 'numero','empresa_codigo', 'empresa_nome_fantasia']} // campos que não podem ser editados
        />
      </div>
    </form>
  );
}
