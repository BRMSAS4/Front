'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from '@/services/auth';
import { useRouter } from 'next/router';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import FormCad from '@/components/Form/FormCad';

import { apiGet } from '@/services/api/apiGet';
import SelectModal from '@/components/GetApi/ModalGet';
import InputForm from '@/components/Form/InputForm';
import LimiteAviso from '@/components/LimiteAlert/LimiteAlert';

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

interface FormData {
  empresa: string;
  filial: string;
}

export default function CadastroUz() {
  const { tema } = useTheme();
  //const isEscuro = tema === 'escuro';
  const router = useRouter();
  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [filiais, setFiliais] = useState<Filial[]>([]);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);


  const [form, setForm] = useState<FormData>({
    empresa: '',
    filial: '',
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

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, maxLength } = e.target;
    setForm((prevForm) => ({
      ...prevForm,
      [name]: value,
    }));

  
    setLimiteAtingido(prev => ({
      ...prev,
      [name]: maxLength !== -1 && value.length >= maxLength,
    }));
  };

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    }));
  }, [empresaSelecionada, filialSelecionada]);

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    console.log('Dados a serem enviados:',form);
    const resultado = await apiClient.post('/unitizador/', form);

    if (resultado.success) {
      alert('✅ Uz cadastrada com sucesso!');
      console.log('Resposta da API:', resultado.data);
    } else {
      alert(`❌ Erro ao cadastrar Uz: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
    }
  };

  const fields = [
    {
      name: 'empresa',
      label: 'Empresa',
      value: form.empresa,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
    {
      name: 'filial',
      label: 'Filial',
      value: form.filial,
      onChange: handleChange,
      type: 'text',
      autoComplete: 'off',
    },
  ];

  return (
    <FormCad
      fields={fields}
      onSubmit={handleSubmit}
      caminho="cadastro > uz"
    >
      {/* Modais de seleção */}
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
      <button type="submit">Cadastrar Uz</button>
    </FormCad>
  );
}
