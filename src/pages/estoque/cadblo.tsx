'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from '@/services/auth';
import { apiClient } from '@/services/api/apiClient';
import { apiGet } from '@/services/api/apiGet';
import { useUserContext } from '@/contexts/UserContext';

import SelectModal from '@/components/GetApi/ModalGet';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import CheckboxForm from '@/components/Form/CheckboxForm';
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

interface BloqueioForm {
  empresa: string;
  filial: string;
  codigo: string;
  rua: string;
  descricao: string;
  ativo: boolean;
}

export default function CadastroBloqueioProduto() {
  const { tema } = useTheme();
  const router = useRouter();
  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [form, setForm] = useState<BloqueioForm>({
    empresa: '',
    filial: '',
    codigo: '',
    rua: '',
    descricao: '',
    ativo: true
  });

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [filiais, setFiliais] = useState<Filial[]>([]);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});

  useEffect(() => {
    setForm(prev => ({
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

      const empresasResult = await apiGet<{ results: Empresa[] }>('http://159.65.242.223:8003/api/v1/empresa/');
      if (empresasResult?.results) setEmpresas(empresasResult.results);
    };

    validarToken();
  }, [router]);

  useEffect(() => {
    if (form.empresa) {
      apiGet<{ results: Filial[] }>(`http://159.65.242.223:8003/api/v1/filial/?empresa=${form.empresa}`)
        .then(data => {
          if (data?.results) setFiliais(data.results);
        });
    } else {
      setFiliais([]);
    }
  }, [form.empresa]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked, maxLength } = e.target;

    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));

    setLimiteAtingido(prev => ({
      ...prev,
      [name]: maxLength !== -1 && value.length >= maxLength,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const resultado = await apiClient.post('/endereco-bloqueio/', form);

    if (resultado.success) {
      alert('✅ Bloqueio cadastrado com sucesso!');
      console.log('Resposta da API:', resultado.data);
    } else {
      alert(`❌ Erro ao cadastrar Bloqueio: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
    }
  };

  const fields = [
    { name: 'empresa', label: 'Empresa', value: form.empresa, onChange: handleChange, type: 'text', maxLength: 2, onSearch: () => setShowModalEmpresa(true) },
    { name: 'filial', label: 'Filial', value: form.filial, onChange: handleChange, type: 'text', maxLength: 4, onSearch: () => {
      if (!form.empresa) {
        alert('Selecione primeiro uma empresa!');
        return;
      }
      setShowModalFilial(true);
    } },
    { name: 'codigo', label: 'Código', value: form.codigo, onChange: handleChange, type: 'text', maxLength: 3 },
    { name: 'rua', label: 'Rua', value: form.rua, onChange: handleChange, type: 'text', maxLength: 4 },
    { name: 'descricao', label: 'Descrição', value: form.descricao, onChange: handleChange, type: 'text', maxLength: 20 },
    { name: 'ativo', label: 'Ativo', value: form.ativo, onChange: handleChange, type: 'checkbox' },
  ];

  return (
    <FormCad
      fields={fields}
      onSubmit={handleSubmit}
      caminho="cadastro > bloqueio"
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
      {/* Botão padrão */}
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '1rem' }}>
        <BotaoPadrao
          label="Cancelar"
          onClick={() => setForm({
            empresa: '',
            filial: '',
            codigo: '',
            rua: '',
            descricao: '',
            ativo: true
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
