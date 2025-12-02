'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from '@/services/auth';
import { JSX } from 'react/jsx-runtime';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';

import { apiGet } from '@/services/api/apiGet';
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

interface FormTransportadora {
  cnpj: string;
  empresa: string;
  filial: string;
  razao_social: string;
  nome_fantasia: string;
  codigo: string;
  ativo: boolean;
}

export default function CadastroTransportadora(): JSX.Element {

  const { tema } = useTheme();
  const router = useRouter();
  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [filiais, setFiliais] = useState<Filial[]>([]);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const [form, setForm] = useState<FormTransportadora>({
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
        
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));

    setLimiteAtingido(prev => ({
      ...prev,
      [name]: maxLength !== -1 && value.length >= maxLength,
    }));
  };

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

    const dadosParaEnvio = {
      ...form,
      cnpj: form.cnpj.replace(/\D/g, ''), // remove máscara do CNPJ
    };

    const resultado = await apiClient.post('/transportadora/', dadosParaEnvio);

    if (resultado.success) {
      alert('✅ Transportadora cadastrada com sucesso!');
      console.log('Resposta da API:', resultado.data);
    } else {
      alert(`❌ Erro ao cadastrar Transportadora: ${resultado.error}`);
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
      onSearch: () => setShowModalEmpresa(true)
    },
    {
      name: 'filial',
      label: <span>Filial<span style={{ color: 'red' }}>*</span></span>,
      value: form.filial,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
      onSearch: () => setShowModalFilial(true)
    },
    {
      name: 'cnpj',
      label: <span>CNPJ<span style={{ color: 'red' }}>*</span></span>,
      value: form.cnpj,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'razao_social',
      label: <span>Razão Social<span style={{ color: 'red' }}>*</span></span>,
      value: form.razao_social,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'nome_fantasia',
      label: <span>Nome Fantasia<span style={{ color: 'red' }}>*</span></span>,
      value: form.nome_fantasia,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'codigo',
      label: <span>Código<span style={{ color: 'red' }}>*</span></span>,
      value: form.codigo,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'ativo',
      label: <span>Ativo<span style={{ color: 'red' }}>*</span></span>,
      value: form.ativo,
      onChange: handleChange,
      type: 'checkbox',
    },
  ];

  return (
    <FormCad
      fields={fields}
      onSubmit={handleSubmit}
      titulo="Cadastro de Transportadora"
      caminho="cadastro > transportadora"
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
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
        <BotaoPadrao label="Salvar" type="submit" onClick={undefined} tipo="verde" />
        <BotaoPadrao label="Cancelar" type="button" onClick={() => {
          setForm({
            empresa: empresaSelecionada,
            filial: filialSelecionada,
            cnpj: '',
            razao_social: '',
            nome_fantasia: '',
            codigo: '',
            ativo: true,
          });
        }} tipo="vermelho" />
      </div>
    </FormCad>
  );
}
