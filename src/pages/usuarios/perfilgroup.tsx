'use client';
import React, { useState, FormEvent , useContext, useEffect} from 'react';
import FormCad from '@/components/Form/FormCad';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import SelectModal from '@/components/GetApi/ModalGet';
import { apiClient } from '@/services/api/apiClient';
import ButtonPadrao from '@/components/Button/BotaoPadrao';
import Link from 'next/link';
import { useUserContext } from '@/contexts/UserContext';
import router from 'next/router';

interface Empresa {
  codigo: string;
  nome_fantasia: string;
}

interface Filial {
  codigo: string;
  nome_fantasia: string;
}

const CadastroGrupoUsuario: React.FC = () => {
  const [form, setForm] = useState({
    filial: '',
    empresa: '',
    descricao: '',
    codigo: '',
    ativo: true,
  });

  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

    useEffect(() => {
    setForm((prev) => ({
        ...prev,
        empresa: empresaSelecionada,
        filial: filialSelecionada,
      }));
    }, [empresaSelecionada, filialSelecionada]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const target = e.target as HTMLInputElement | HTMLSelectElement;
    const { name, value, type } = target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? (target as HTMLInputElement).checked : value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const response = await apiClient.post('/perfil-group/', form);
      if (response.success) {
        alert('Grupo de usuário cadastrado com sucesso!');
        setForm({ filial: filialSelecionada, empresa: empresaSelecionada, descricao: '', codigo: '', ativo: true }); // Reseta o formulário
      } else {
        alert('Erro ao cadastrar grupo de usuário: ' + (response.error?.message || 'Erro desconhecido.'));
      }
    } catch (error) {
      console.error('Erro ao cadastrar grupo de usuário:', error);
      alert('Erro inesperado ao cadastrar grupo de usuário.');
    }
  };

  const handleEmpresaSearch = () => {
    setShowModalEmpresa(true);
  };

  const handleFilialSearch = () => {
    if (!form.empresa) {
      alert('Selecione primeiro uma empresa!');
      return;
    }
    setShowModalFilial(true);
  };

  const fields = [
    {
      label: (
        <span>
          <strong>Empresa</strong> <span style={{ color: 'red' }}>*</span>
        </span>
      ),
      name: 'empresa',
      value: form.empresa,
      onChange: handleChange,
      maxLength: 10,
      placeholder: 'Informe a empresa',
      onSearch: handleEmpresaSearch,
      required: true,
    },
    {
      label: (
        <span>
          <strong>Filial</strong> <span style={{ color: 'red' }}>*</span>
        </span>
      ),
      name: 'filial',
      value: form.filial,
      onChange: handleChange,
      maxLength: 10,
      placeholder: 'Informe a filial',
      onSearch: handleFilialSearch,
      required: true,
    },
    {
      label: (
        <span>
          <strong>Descrição</strong> <span style={{ color: 'red' }}>*</span>
        </span>
      ),
      name: 'descricao',
      value: form.descricao,
      onChange: handleChange,
      maxLength: 65,
      placeholder: 'Informe a descrição',
      required: true,
    },
    {
      label: (
        <span>
          <strong>Código</strong> <span style={{ color: 'red' }}>*</span>
        </span>
      ),
      name: 'codigo',
      value: form.codigo,
      onChange: handleChange,
      maxLength: 35,
      placeholder: 'Informe o código',
      required: true,
    },
    {
      label: (
        <span>
          <strong>Ativo</strong> <span style={{ color: 'red' }}>*</span>
        </span>
      ),
      name: 'ativo',
      type: 'checkbox',
      checked: true, // Sempre marcado por padrão
      onChange: handleChange,
      required: true,
    },
  ];

  return (
    <>
      <FormCad
        fields={fields}
        onSubmit={handleSubmit}
        caminho="cadastro > grupo"
        titulo='Cadastro Grupo Usuário'
      >
        <ButtonPadrao
          type="button"
          label="Cancelar"
          onClick={() => router.back()}
          tipo="vermelho"
        />
        <ButtonPadrao
                  type="submit"
                  label="Salvar"
                  tipo="verde" onClick={undefined}        />
      </FormCad>
      {showModalEmpresa && (
        <SelectModal
          title="Selecionar Empresa"
          url="http://209.97.151.222:8003/api/v1/empresa/"
          displayField={(item: Empresa) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(empresa: Empresa) => {
            setForm((prev) => ({
              ...prev,
              empresa: empresa.codigo,
              filial: '',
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
            setForm((prev) => ({
              ...prev,
              filial: filial.codigo,
            }));
            setShowModalFilial(false);
          }}
          onClose={() => setShowModalFilial(false)}
        />
      )}
    </>
  );
};

export default CadastroGrupoUsuario;
