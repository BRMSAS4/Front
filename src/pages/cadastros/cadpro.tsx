'use client';
import { useState, useEffect, ChangeEvent, FormEvent, JSX } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api/apiClient';
import { refreshTokenIfNeeded } from '@/services/auth';
import { apiGet } from '@/services/api/apiGet'; 
import { useUserContext } from '@/contexts/UserContext';

import SelectModal from '@/components/GetApi/ModalGet';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import FormCad from '@/components/Form/FormCad';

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

interface ProdutoForm {
  codigo: string;
  empresa: string;
  filial: string;
  descricao: string;
  unidade_medida: string;
  peso_bruto: string;
  peso_liquido: string;
  altura: string;
  largura: string;
  comprimento: string;
  ativo: boolean;
}

export default function CadastroProduto(): JSX.Element {
  const { tema } = useTheme();
  const router = useRouter();
  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [filiais, setFiliais] = useState<Filial[]>([]);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const [form, setForm] = useState<ProdutoForm>({
    codigo: '',
    empresa: '',
    filial: '',
    descricao: '',
    unidade_medida: '',
    peso_bruto: '',
    peso_liquido: '',
    altura: '',
    largura: '',
    comprimento: '',
    ativo: true,
  });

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

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
    setLimiteAtingido(prev => ({
      ...prev,
      [name]: length !== -1 && value.length >= length,
    }));
  };

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    }));
  }, [empresaSelecionada, filialSelecionada]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validação obrigatória para todos os campos
    if (
      !form.empresa ||
      !form.filial ||
      !form.codigo ||
      !form.descricao ||
      !form.unidade_medida ||
      !form.peso_bruto ||
      !form.peso_liquido ||
      !form.altura ||
      !form.largura ||
      !form.comprimento
    ) {
      alert('Todos os campos obrigatórios devem ser preenchidos!');
      return;
    }

    //const dadosParaEnvio = { form };
    const resultado = await apiClient.post('/produto/', form);
    console.log(form);
    if (resultado.success) {
      alert('✅ Produto cadastrada com sucesso!');
      console.log('Resposta da API:', resultado.data);
    } else {
      alert(`❌ Erro ao cadastrar Produto: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
    }
  };

  const fields = [
    {
      name: 'empresa',
      label: <span>Empresa<span style={{ color: 'red' }}>*</span></span>,
      value: form.empresa,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
      maxLength: 2,
      onSearch: () => setShowModalEmpresa(true),
    },
    {
      name: 'filial',
      label: <span>Filial<span style={{ color: 'red' }}>*</span></span>,
      value: form.filial,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
      maxLength: 4,
      onSearch: () => setShowModalFilial(true),
    },
    { name: 'codigo', label: <span>Código<span style={{ color: 'red' }}>*</span></span>, value: form.codigo, onChange: handleChange, type: 'text', maxLength: 20 },
    { name: 'descricao', label: <span>Descrição<span style={{ color: 'red' }}>*</span></span>, value: form.descricao, onChange: handleChange, type: 'text', maxLength: 20 },
    { name: 'unidade_medida', label: <span>Unidade de Medida<span style={{ color: 'red' }}>*</span></span>, value: form.unidade_medida, onChange: handleChange, type: 'text', maxLength: 2 },
    { name: 'peso_bruto', label: <span>Peso Bruto (kg)<span style={{ color: 'red' }}>*</span></span>, value: form.peso_bruto, onChange: handleChange, type: 'text', maxLength: 2 },
    { name: 'peso_liquido', label: <span>Peso Líquido (kg)<span style={{ color: 'red' }}>*</span></span>, value: form.peso_liquido, onChange: handleChange, type: 'text', maxLength: 2 },
    { name: 'altura', label: <span>Altura (cm)<span style={{ color: 'red' }}>*</span></span>, value: form.altura, onChange: handleChange, type: 'text', maxLength: 2 },
    { name: 'largura', label: <span>Largura (cm)<span style={{ color: 'red' }}>*</span></span>, value: form.largura, onChange: handleChange, type: 'text', maxLength: 10 },
    { name: 'comprimento', label: <span>Comprimento (cm)<span style={{ color: 'red' }}>*</span></span>, value: form.comprimento, onChange: handleChange, type: 'text', maxLength: 10 },
    { name: 'ativo', label: <span>Ativo<span style={{ color: 'red' }}>*</span></span>, value: form.ativo, onChange: handleChange, type: 'checkbox' },
  ];

  return (
    <FormCad
      fields={fields}
      onSubmit={handleSubmit}
      titulo="Cadastro de Produto"
      caminho="Cadastros > produto"
    >
      {/* Modais de seleção */}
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
      {/* Botões padrão */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
        <BotaoPadrao
          label="Cancelar"
          onClick={() => setForm({
            codigo: '',
            empresa: '',
            filial: '',
            descricao: '',
            unidade_medida: '',
            peso_bruto: '',
            peso_liquido: '',
            altura: '',
            largura: '',
            comprimento: '',
            ativo: true,
          })}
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
  );
}
