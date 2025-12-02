'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import { refreshTokenIfNeeded } from '@/services/auth';
import { JSX } from 'react/jsx-runtime';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';

import Link from 'next/link';
import FormCad from '@/components/Form/FormCad';
import SelectModal from '@/components/GetApi/ModalGet';
import ButtonPadrao from '@/components/Button/BotaoPadrao';

type FormState = {
  empresa: string;
  filial: string;
  codigo?: string;
  descricao?: string;
};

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

export default function CadastroPerfis(): JSX.Element {
  const router = useRouter();

  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [filiais, setFiliais] = useState<Filial[]>([]);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const [form, setForm] = useState<FormState>({
    empresa: '',
    filial: '',
    codigo: '',
    descricao: '',
  });
  
    useEffect(() => {
    setForm((prev) => ({
      ...prev,
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    }));
  }, [empresaSelecionada, filialSelecionada]);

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

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    console.log(form)

    //const dadosParaEnvio = {form};
    const resultado = await apiClient.post('/perfil-group/', form);

    if (resultado.success) {
      alert('✅ Grupo cadastrada com sucesso!');
      console.log('Resposta da API:', resultado.data);
    } else {
      alert(`❌ Erro ao cadastrar Grupo: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
    }
  };

  const fields = [
    {
      name: 'empresa',
      label: (
        <span>
          <strong>Empresa</strong> <span style={{ color: 'red' }}>*</span>
        </span>
      ),
      value: form.empresa,
      onChange: handleChange,
      type: 'text',
      onSearch: () => setShowModalEmpresa(true),
      isRequired: true,
    },
    {
      name: 'filial',
      label: (
        <span>
          <strong>Filial</strong> <span style={{ color: 'red' }}>*</span>
        </span>
      ),
      value: form.filial,
      onChange: handleChange,
      type: 'text',
      onSearch: () => setShowModalFilial(true),
      isRequired: true,
    },
    { name: 'codigo', label: <strong>Código</strong>, value: form.codigo || '', onChange: handleChange, type: 'text' },
    { name: 'descricao', label: <strong>Descrição</strong>, value: form.descricao || '', onChange: handleChange, type: 'text' },
  ];

  return (
    <>
      <FormCad
        fields={fields}
        onSubmit={handleSubmit}
        caminho="cadastro > perfil"
      >
        <ButtonPadrao type="ButtonPadrao" label="Cancelar" onClick={() => router.back()} tipo='vermelho' />
        <ButtonPadrao type="submit" label="Salvar" color="primary" tipo='verde'/>
        <Link href="/menupage/cadperfil">
          <ButtonPadrao type="ButtonPadrao" label="Cadastrar Perfis" onClick={undefined} />
        </Link>
      </FormCad>
      {showModalEmpresa && (
        <SelectModal
          title="Selecionar Empresa"
          url="http://209.97.151.222:8003/api/v1/empresa/"
          displayField={(item: Empresa) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(empresa: Empresa) => {
            setForm(prev => ({
              ...prev,
              empresa: empresa.codigo,
              filial: ''
            }));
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
            setForm(prev => ({
              ...prev,
              filial: filial.codigo
            }));
            setShowModalFilial(false);
          }}
          onClose={() => setShowModalFilial(false)}
        />
      )}
    </>
  );
}
