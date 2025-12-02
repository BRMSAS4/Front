'use client';
import { useState, ChangeEvent, FormEvent, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api/apiClient';
import { refreshTokenIfNeeded } from '@/services/auth';
import { formatarCNPJ, limparCNPJ } from '@/utils/cnpj';
import { useUserContext } from '@/contexts/UserContext';
import { addNotification } from '@/components/Notificacao/notification';

import SelectModal from '@/components/GetApi/ModalGet';
import FormCad from '@/components/Form/FormCad';
import InputLimitado from '@/components/InputLimitado/InputLimitado';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';

interface UsuarioForm {
  empresa: string;
  filial: string;
  nameuser: string;
  email: string;
  cnpj: string;
  first_name: string;
  last_name: string;
  password: string;
}

export default function CadastroUsuario() {
  const [form, setForm] = useState<UsuarioForm>({
    empresa: '',
    filial: '',
    nameuser: '',
    email: '',
    cnpj: '',
    first_name: '',
    last_name: '',
    password: '',
  });
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const router = useRouter();

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    }));
  }, [empresaSelecionada, filialSelecionada]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    const novoValor = name === 'cnpj' ? formatarCNPJ(value) : value;
    setForm((prev) => ({ ...prev, [name]: novoValor }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    // Validação dos campos obrigatórios
    if (!form.empresa) {
      addNotification('warning', 'Atenção', 'O campo Empresa é obrigatório.');
      return;
    }
    if (!form.filial) {
      addNotification('warning', 'Atenção', 'O campo Filial é obrigatório.');
      return;
    }

    const dadosParaEnvio = { ...form, cnpj: limparCNPJ(form.cnpj) };
    const resultado = await apiClient.post('/accounts/', dadosParaEnvio);
    if (resultado.success) {
      addNotification('success', 'Sucesso', '✅ Usuário cadastrado com sucesso!');
      setForm({
        empresa: empresaSelecionada,
        filial: filialSelecionada,
        nameuser: '',
        email: '',
        cnpj: '',
        first_name: '',
        last_name: '',
        password: '',
      });
    } else {
      addNotification('danger', 'Erro ao cadastrar usuário', `❌ ${resultado.error || 'Erro desconhecido'}`);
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
      onSearch: () => setShowModalFilial(true),
    },
    {
      name: 'nameuser',
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Nome de Usuário</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.nameuser,
      onChange: handleChange,
      type: 'text',
    },
    {
      name: 'first_name',
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Primeiro Nome</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.first_name,
      onChange: handleChange,
      type: 'text',
    },
    {
      name: 'last_name',
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Sobrenome</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.last_name,
      onChange: handleChange,
      type: 'text',
    },
    {
      name: 'email',
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>E-mail</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.email,
      onChange: handleChange,
      type: 'email',
    },
    {
      name: 'cnpj',
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>CNPJ</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.cnpj,
      onChange: handleChange,
      type: 'custom',
      render: () => (
        <InputLimitado
          label="CNPJ"
          name="cnpj"
          value={form.cnpj}
          onChange={handleChange}
          maxDigits={14}
          placeholder="Digite o CNPJ"
        />
      ),
    },
    {
      name: 'password',
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Senha</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.password,
      onChange: handleChange,
      type: 'password',
    },
  ];

  return (
    <>
      <FormCad
        fields={fields}
        onSubmit={handleSubmit}
        caminho="cadastro > cadastro usuario"
        titulo="Cadastro de Usuário"
      >
        <div style={{ display: 'flex', gap: '0.5rem', marginTop: '1rem' }}>
          <BotaoPadrao
            type="button"
            label="Cancelar"
            tipo='vermelho'
            onClick={() => setForm({ empresa: '', filial: '', nameuser: '', email: '', cnpj: '', first_name: '', last_name: '', password: '' })}
          />
          <BotaoPadrao type="submit" label="Salvar" onClick={() => {handleSubmit}} tipo='verde' />
        </div>
      </FormCad>

      {showModalEmpresa && (
        <SelectModal
          title="Selecionar Empresa"
          url="http://209.97.151.222:8003/api/v1/empresa/"
          displayField={(item: { codigo: string; nome_fantasia: string }) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(empresa: { codigo: string }) => {
            setForm((prev) => ({ ...prev, empresa: empresa.codigo, filial: '' }));
            setShowModalEmpresa(false);
          }}
          onClose={() => setShowModalEmpresa(false)}
        />
      )}

      {showModalFilial && (
        <SelectModal
          title="Selecionar Filial"
          url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${form.empresa}`}
          displayField={(item: { codigo: string; nome_fantasia: string }) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(filial: { codigo: string }) => {
            setForm((prev) => ({ ...prev, filial: filial.codigo }));
            setShowModalFilial(false);
          }}
          onClose={() => setShowModalFilial(false)}
        />
      )}
    </>
  );
}