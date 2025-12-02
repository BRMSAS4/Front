'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from '@/services/auth';
import { JSX } from 'react/jsx-runtime';
import { useUserContext } from '@/contexts/UserContext';
import { addNotification } from '@/components/Notificacao/notification';
import { ReactNotifications } from 'react-notifications-component';

import SelectModal from '@/components/GetApi/ModalGet';
import FormCad from '@/components/Form/FormCad';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import { apiGet } from '@/services/api/apiGet';
import TabelaGenerica, { Coluna } from '@/components/TabelaGenerica/TabelaGenerica';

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

interface TipoEnderecoForm {
  empresa: string;
  filial: string;
  codigo: string;
  descricao: string;
  fixo: boolean;
  ativo: boolean;
}

const colunasRelatorio: Coluna[] = [
  { chave: 'empresa', titulo: 'Empresa' },
  { chave: 'filial', titulo: 'Filial' },
  { chave: 'codigo', titulo: 'Código' },
  { chave: 'descricao', titulo: 'Descrição' },
  { chave: 'ativo', titulo: 'Ativo' },
  { chave: 'fixo', titulo: 'Fixo' },
];

const renderCampo = (coluna: Coluna, valor: any) => {
  if (coluna.chave === 'ativo' || coluna.chave === 'fixo') {
    return valor ? 'Sim' : 'Não';
  }
  return valor;
};

export default function CadastroTipo(): JSX.Element {
  const { tema } = useTheme();

  const router = useRouter();
  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [filiais, setFiliais] = useState<Filial[]>([]);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  
  const [form, setForm] = useState<TipoEnderecoForm & { fixo: boolean }>({
    empresa: '',
    filial: '',
    codigo: '',
    descricao: '',
    ativo: true,
    fixo: false,
  });

  const [dadosRelatorio, setDadosRelatorio] = useState<Record<string, any>[]>([]);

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
  
  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    }));
  }, [empresaSelecionada, filialSelecionada]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setLimiteAtingido(prev => ({
      ...prev,
      [name]: value.length >= 0,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validação obrigatória
    if (!form.empresa || !form.filial || !form.codigo || !form.descricao) {
      addNotification('warning', 'Campos obrigatórios', 'Os campos Empresa, Filial, Código e Descrição são obrigatórios!');
      return;
    }

    console.log('Dados do Tipo de Endereço:', form);

    try {
      const token = localStorage.getItem('accessToken');

      const response = await fetch('http://209.97.151.222:8003/api/v1/endereco-tipo/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (response.ok) {
        addNotification('success', 'Sucesso', 'Cadastro do tipo de endereço efetuado com sucesso!');

        setForm({ empresa: empresaSelecionada, filial: filialSelecionada, codigo: '', descricao: '', ativo: true, fixo: false });

      } else {
        addNotification('danger', 'Erro', `Erro ao cadastrar o tipo de endereço: ${data.error || 'Verifique os dados.'}`);
        console.log('Resposta da API:', data);
      }
    } catch (error) {
      console.error('Erro na requisição:', error);
      addNotification('danger', 'Erro', 'Erro ao cadastrar tipo. Tente novamente.');
    }
  };

  const fields = [
    {
      name: 'empresa',
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Empresa</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.empresa,
      onChange: handleChange,
      type: 'text',
      maxLength: 2,
      onSearch: () => setShowModalEmpresa(true),
    },
    {
      name: 'filial',
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Filial</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.filial,
      onChange: handleChange,
      type: 'text',
      maxLength: 4,
      onSearch: () => {
        if (!form.empresa) {
          addNotification('warning', 'Atenção', 'Selecione primeiro uma empresa!');
          return;
        }
        setShowModalFilial(true);
      },
    },
    {
      name: 'codigo',
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Código</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.codigo,
      onChange: handleChange,
      type: 'text',
    },
    {
      name: 'descricao',
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Descrição</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.descricao,
      onChange: handleChange,
      type: 'text',
    },
    { name: 'ativo', label: 'Ativo', value: form.ativo, onChange: handleChange, type: 'checkbox' },
    { name: 'fixo', label: 'Fixo', value: form.fixo, onChange: handleChange, type: 'checkbox' },
  ];

  const carregarRelatorio = async () => {
    try {
      const query = new URLSearchParams();
      if (form.empresa) query.append('empresa', form.empresa);
      if (form.filial) query.append('filial', form.filial);

      const resultado = await apiGet<{ results: any[] }>(
        `http://209.97.151.222:8003/api/v1/endereco-tipo/?${query.toString()}`
      );
      if (resultado?.results) {
        setDadosRelatorio(resultado.results);
      } else {
        addNotification('warning', 'Atenção', 'Nenhum dado encontrado para o relatório.');
      }
    } catch (error) {
      console.error('Erro ao carregar relatório:', error);
      addNotification('danger', 'Erro', 'Erro ao carregar relatório de tipos de endereço.');
    }
  };

  {/*useEffect(() => {
    carregarRelatorio();
  }, []);*/}

  return (
    <>
      <FormCad
        fields={fields.filter(f => f.name !== 'ativo' && f.name !== 'fixo')}
        onSubmit={handleSubmit}
        titulo="Cadastro Tipo de Endereço"
        caminho="Estoque > tipo endereço"
      >
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
            gap: '32px',
            alignItems: 'start',
            marginBottom: '24px',
          }}
        >
          <div>
            {showModalEmpresa && (
              <SelectModal
                title="Selecionar Empresa"
                url="http://209.97.151.222:8003/api/v1/empresa/"
                displayField={(item: Empresa) => `${item.codigo} - ${item.nome_fantasia}`}
                onSelect={(empresa: Empresa) => {
                  setForm({ ...form, empresa: empresa.codigo, filial: '' });
                  setShowModalEmpresa(false);
                }}
                onClose={() => setShowModalEmpresa(false)}
              />
            )}
            {showModalFilial && (
              <SelectModal
                title="Selecionar Filial"
                url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${form.empresa}`}
                displayField={(item: Filial) => `${item.codigo} - ${item.nome_fantasia}`}
                onSelect={(filial: Filial) => {
                  setForm({ ...form, filial: filial.codigo });
                  setShowModalFilial(false);
                }}
                onClose={() => setShowModalFilial(false)}
              />
            )}
          </div>
        </div>

        {/* Checkboxes lado a lado */}
        <div style={{ display: 'flex', gap: '2rem', marginBottom: '1rem' }}>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              name="ativo"
              checked={form.ativo}
              onChange={handleChange}
            />
            Ativo
          </label>
          <label style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <input
              type="checkbox"
              name="fixo"
              checked={form.fixo}
              onChange={handleChange}
            />
            Fixo
          </label>
        </div>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
          <BotaoPadrao
            label="Cancelar"
            onClick={() => setForm({ empresa: '', filial: '', codigo: '', descricao: '', ativo: true, fixo: false })}
            tipo="vermelho"
          />
          <BotaoPadrao
            label="Salvar"
            type="submit"
            onClick={undefined}
            tipo="verde"
          />
        </div>
      </FormCad>

      {/* Botão de consulta */}
      <div style={{ marginTop: '1rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <BotaoPadrao
              label="Filtrar"
              onClick={carregarRelatorio}
              tipo="verde"
            />
        </div>
      </div>

      {/* Relatório de tipos de endereço */}
      <div style={{ marginTop: '1rem' }}>
        <h2 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>Relatório de Tipos de Endereço</h2>
        <TabelaGenerica
          colunas={colunasRelatorio}
          dados={dadosRelatorio.length > 0 ? dadosRelatorio : [Object.fromEntries(colunasRelatorio.map(col => [col.chave, '']))]}
          desativarEdicao={true}
          desativarExclusao={true}
          apiEndpoint={''}
          onEditar={() => {}}
          onDeletar={() => {}}
          renderCampo={renderCampo}
        />
      </div>
    </>
  );
}
