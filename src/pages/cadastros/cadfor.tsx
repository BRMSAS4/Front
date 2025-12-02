'use client';

import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/router';
import { apiGet } from '@/services/api/apiGet';
import { apiClient } from '@/services/api/apiClient';
import { refreshTokenIfNeeded } from '@/services/auth';
import { useUserContext } from '@/contexts/UserContext';

import SelectModal from '@/components/GetApi/ModalGet';
import InputForm from '@/components/Form/InputForm';
import InputLimitado from '@/components/InputLimitado/InputLimitado';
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

interface FornecedorForm {
  cnpj: string;
  empresa: string;
  filial: string;
  razao_social: string;
  nome_fantasia: string;
  codigo: string;
  ativo: boolean;
}

export default function CadastroFornecedor() {
  const { tema } = useTheme();

  const router = useRouter();
  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [filiais, setFiliais] = useState<Filial[]>([]);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const [form, setForm] = useState<FornecedorForm>({
    cnpj: '',
    empresa: '',
    filial: '',
    razao_social: '',
    nome_fantasia: '',
    codigo: '',
    ativo: true,
  });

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

  function formatarCNPJ(cnpj: string): string {
    const somenteNumeros = cnpj.replace(/\D/g, '').slice(0, 14);
    return somenteNumeros
      .replace(/^(\d{2})(\d)/, '$1.$2')
      .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1/$2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  }

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    }));
  }, [empresaSelecionada, filialSelecionada]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked, maxLength } = e.target;
    let novoValor = value;
    if (name === 'cnpj') {
      novoValor = formatarCNPJ(value);
    }
    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : novoValor,
    }));
    if (type !== 'checkbox') {
      setLimiteAtingido(prev => ({
        ...prev,
        [name]: maxLength !== -1 && value.length >= maxLength,
      }));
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
      onSearch: () => setShowModalEmpresa(true)
    },
    {
      name: 'filial',
      label: <span>Filial<span style={{ color: 'red' }}>*</span></span>,
      value: form.filial,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
      maxLength: 4,
      onSearch: () => setShowModalFilial(true)
    },
    { name: 'cnpj', label: <span>CNPJ<span style={{ color: 'red' }}>*</span></span>, value: form.cnpj, onChange: handleChange, type: 'text', autoComplete: 'off', maxLength: 18 },
    { name: 'razao_social', label: <span>Razão Social<span style={{ color: 'red' }}>*</span></span>, value: form.razao_social, onChange: handleChange, type: 'text', autoComplete: 'off', maxLength: 20 },
    { name: 'nome_fantasia', label: <span>Nome Fantasia<span style={{ color: 'red' }}>*</span></span>, value: form.nome_fantasia, onChange: handleChange, type: 'text', autoComplete: 'off', maxLength: 12 },
    { name: 'codigo', label: <span>Código<span style={{ color: 'red' }}>*</span></span>, value: form.codigo, onChange: handleChange, type: 'text', autoComplete: 'off', maxLength: 10 },
    { name: 'ativo', label: <span>Ativo<span style={{ color: 'red' }}>*</span></span>, value: form.ativo, onChange: handleChange, type: 'checkbox' },
  ];

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();
    // Validação obrigatória para todos os campos
    if (
      !form.empresa ||
      !form.filial ||
      !form.cnpj ||
      !form.razao_social ||
      !form.nome_fantasia ||
      !form.codigo
    ) {
      alert('Todos os campos obrigatórios devem ser preenchidos!');
      return;
    }
    const dadosParaEnvio = { ...form, cnpj: form.cnpj.replace(/\D/g, '') };
    const resultado = await apiClient.post('/fornecedor/', dadosParaEnvio);
    if (resultado.success) {
      alert('✅ Fornecedor cadastrada com sucesso!');
      console.log('Resposta da API:', resultado.data);
    } else {
      alert(`❌ Erro ao cadastrar Fornecedor: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
    }
  };

  return (
    <FormCad
      fields={fields}
      onSubmit={handleSubmit}
      titulo="Cadastro de Fornecedor"
      caminho="cadastro > fornecedor"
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
            cnpj: '',
            empresa: '',
            filial: '',
            razao_social: '',
            nome_fantasia: '',
            codigo: '',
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
