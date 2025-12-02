'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import { refreshTokenIfNeeded } from '@/services/auth';
import { JSX } from 'react/jsx-runtime';
import {useUserContext} from '@/contexts/UserContext';
import { addNotification } from '@/components/Notificacao/notification';

import SelectModal from '@/components/GetApi/ModalGet';
import FormCad from '@/components/Form/FormCad';
import ButtonPadrao from '@/components/Button/BotaoPadrao';


export default function CadastroPerfil(): JSX.Element {
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const { tema } = useTheme();
  const router = useRouter();
  const { empresaSelecionada, filialSelecionada } = useUserContext();

  useEffect(() => {
      setForm((prev) => ({
        ...prev,
        empresa: empresaSelecionada,
        filial: filialSelecionada,
      }));
  }, [empresaSelecionada, filialSelecionada]);

  const [form, setForm] = useState({
    empresa: '',
    filial: '',
    usuario: '',
    codigo: [''], // ✅ corrigido
    descricao: '', // ✅ corrigido
  });

  const [limites, setLimites] = useState({
    empresa: false,
    filial: false,
    descricao: false,
    codigo: [false], // ✅ corrigido
  });

  useEffect(() => {
    const validarToken = async () => {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        addNotification('danger', 'Erro', '❌ Sessão expirada. Faça login novamente.');
        router.push('/');
      }
    };
    validarToken();
  }, [router]);

  useEffect(() => {
    setForm(prev => ({
      ...prev,
      empresa: empresaSelecionada,
      filial: filialSelecionada
    }));
  }, [empresaSelecionada, filialSelecionada]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, maxLength } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (name !== 'codigo') {
      setLimites((prev) => ({
        ...prev,
        [name]: maxLength !== -1 && value.length >= maxLength,
      }));
    }
  };

  const handleCodigoChange = (index: number, value: string, maxLength: number) => {
    const novosCodigos = [...form.codigo];
    novosCodigos[index] = value;

    setForm((prev) => ({
      ...prev,
      codigo: novosCodigos,
    }));

    const novosLimites = [...limites.codigo];
    novosLimites[index] = maxLength !== -1 && value.length >= maxLength;

    setLimites((prev) => ({
      ...prev,
      codigo: novosLimites,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    await handleApiSubmit();
  };

  const handleApiSubmit = async () => {
    try {
      // Validação dos campos obrigatórios
      if (!form.empresa) {
        addNotification('warning', 'Atenção', 'O campo Empresa é obrigatório.');
        return;
      }
      if (!form.filial) {
        addNotification('warning', 'Atenção', 'O campo Filial é obrigatório.');
        return;
      }

      const token = localStorage.getItem('accessToken');

      // Envio unitário do código
      const payload = {
        empresa: form.empresa,
        filial: form.filial,
        codigo: form.codigo[0], // Enviar apenas o primeiro código
        descricao: form.descricao,
      };

      const response = await fetch('http://209.97.151.222:8003/api/v1/perfil/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      });

      const data = await response.json();

      if (!response.ok) {
        addNotification('danger', 'Erro ao cadastrar perfil', `❌ Erro ao cadastrar perfil: ${data.error || 'Verifique os dados.'}`);
        addNotification('danger', 'Resposta da API:', JSON.stringify(data));
        return;
      }

      addNotification('success', 'Sucesso', '✅ Perfil cadastrado com sucesso!');
    } catch (error) {
      console.error('Erro na requisição:', error);
      addNotification('danger', 'Erro', '❌ Erro ao cadastrar Perfil. Tente novamente.');
    }
  };

  const handleCancelar = () => {
    setForm({ empresa: '', filial: '', usuario: '', codigo: [''], descricao: '' });
    setLimites({ empresa: false, filial: false, descricao: false, codigo: [false] });
    addNotification('danger', 'Cadastro cancelado', '❌ Cadastro cancelado.');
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
  ];

  return (
    <>
      <FormCad
        fields={fields}
        onSubmit={handleSubmit}
        caminho="cadastro > perfil"
        titulo="Cadastro de Perfil"
      >
        {/* Bloco customizado para códigos dinâmicos */}
        <div style={{ width: '100%', marginBottom: '1rem' }}>
          <label style={{ fontWeight: 'bold', color: '#000' }}>
            Código <span style={{ color: 'red' }}>*</span>
          </label>
          <p style={{ fontSize: '0.9rem', color: '#555', marginBottom: '0.5rem' }}>
            Insira o código do perfil.
          </p>
          <input
            name="codigo"
            value={form.codigo[0]}
            onChange={(e) => handleCodigoChange(0, e.target.value, 20)}
            maxLength={20}
            style={{
              padding: 8,
              border: '1px solid #ccc',
              borderRadius: 6,
              fontSize: '1rem',
              flex: 1,
            }}
          />
          {limites.codigo[0] && (
            <p style={{ color: '#e43e33', fontSize: 12 }}>
              O código atingiu o limite de 20 caracteres!
            </p>
          )}
        </div>
        {limites.empresa && (<p style={{ color: '#e43e33', fontSize: 12 }}>Limite de 20 caracteres atingido!</p>)}
        {limites.filial && (<p style={{ color: '#e43e33', fontSize: 12 }}>Limite de 20 caracteres atingido!</p>)}
        {limites.descricao && (<p style={{ color: '#e43e33', fontSize: 12 }}>Limite de 50 caracteres atingido!</p>)}
        <div style={{ display: 'flex',  gap: '0.5rem', marginTop: '1rem' }}>
          <ButtonPadrao
            type="button"
            onClick={handleCancelar}
            style={{ fontSize: 12 }}
            label="Cancelar"
          />
          <ButtonPadrao
            type="button"
            onClick={handleApiSubmit}
            style={{ fontSize: 12, padding: '4px 12px' }}
            label="Salvar"
            tipo="verde"
          />
        </div>
      </FormCad>

     
      {/* Modais de seleção */}
      {showModalEmpresa && (
        <SelectModal
          title="Selecionar Empresa"
          url="http://209.97.151.222:8003/api/v1/empresa/"
          displayField={(item: { codigo: string; nome_fantasia: string }) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(empresa: { codigo: string }) => {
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
          displayField={(item: { codigo: string; nome_fantasia: string }) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(filial: { codigo: string }) => {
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
