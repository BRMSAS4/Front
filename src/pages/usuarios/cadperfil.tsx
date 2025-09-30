'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import { refreshTokenIfNeeded } from '@/services/auth';
import SelectModal from '@/components/GetApi/ModalGet';
import FormCad from '@/components/Form/FormCad';
import { JSX } from 'react/jsx-runtime';
import { useUserContext } from '@/contexts/UserContext';

export default function CadastroPerfil(): JSX.Element {
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const { tema } = useTheme();
  const router = useRouter();
  const { empresaSelecionada, filialSelecionada } = useUserContext();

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
        alert("Sessão expirada. Faça login novamente.");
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

  const adicionarCampoCodigo = () => {
    setForm((prev) => ({
      ...prev,
      codigo: [...prev.codigo, ''],
    }));
    setLimites((prev) => ({
      ...prev,
      codigo: [...prev.codigo, false],
    }));
  };

  const removerCampoCodigo = (index: number) => {
    const novosCodigos = [...form.codigo];
    const novosLimites = [...limites.codigo];

    novosCodigos.splice(index, 1);
    novosLimites.splice(index, 1);

    setForm((prev) => ({
      ...prev,
      codigo: novosCodigos,
    }));

    setLimites((prev) => ({
      ...prev,
      codigo: novosLimites,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log('📥 Dados do formulário:', form);
    await handleApiSubmit();
  };

  const handleApiSubmit = async () => {
    try {
      const token = localStorage.getItem('accessToken');

      for (const codigo of form.codigo) {
        const payload = {
          empresa: form.empresa,
          filial: form.filial,
          codigo: codigo,
          descricao: form.descricao,
        };

        const response = await fetch('http://159.65.242.223:8003/api/v1/perfil/', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        });

        const data = await response.json();

        if (!response.ok) {
          alert(`❌ Erro ao cadastrar perfil: ${data.error || 'Verifique os dados.'}`);
          console.error('Resposta da API:', data);
          return;
        }
      }

      alert('✅ Todos os perfis foram cadastrados com sucesso!');
    } catch (error) {
      console.error('Erro na requisição:', error);
      alert('❌ Erro ao cadastrar Perfis. Tente novamente.');
    }
  };

  const handleCancelar = () => {
    setForm({ empresa: '', filial: '', usuario: '', codigo: [''], descricao: '' });
    setLimites({ empresa: false, filial: false, descricao: false, codigo: [false] });
    alert('❌ Cadastro cancelado.');
  };

  const fields = [
    {
      name: 'empresa',
      label: 'Empresa',
      value: form.empresa,
      onChange: handleChange,
      type: 'text',
      onSearch: () => setShowModalEmpresa(true)
    },
    {
      name: 'filial',
      label: 'Filial',
      value: form.filial,
      onChange: handleChange,
      type: 'text',
      onSearch: () => setShowModalFilial(true)
    },
    { name: 'descricao', label: 'Descrição', value: form.descricao, onChange: handleChange, type: 'text' },
  ];

  return (
    <>
      <FormCad
        fields={fields}
        onSubmit={handleSubmit}
        caminho="cadastro > perfil"
      >
        {/* Bloco customizado para códigos dinâmicos */}
        <div style={{ width: '100%', marginBottom: '1rem' }}>
          <label style={{ fontWeight: 500, marginBottom: 4 }}>Código(s)</label>
          {form.codigo.map((codigo, index) => (
            <div key={index} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
              <input
                name={`codigo-${index}`}
                value={codigo}
                onChange={e => handleCodigoChange(index, e.target.value, 20)}
                maxLength={20}
                style={{ padding: 8, border: '1px solid #ccc', borderRadius: 6, fontSize: '1rem', flex: 1 }}
              />
              {form.codigo.length > 1 && (
                <button
                  type="button"
                  onClick={() => removerCampoCodigo(index)}
                  style={{ color: '#e43e33', fontSize: 14, background: 'none', border: 'none', cursor: 'pointer' }}
                >Remover</button>
              )}
            </div>
          ))}
          <button
            type="button"
            onClick={adicionarCampoCodigo}
            style={{ fontSize: 12, color: '#222', background: 'transparent', border: 'none', cursor: 'pointer', marginTop: 4, padding: '2px 8px' }}
          >➕ Adicionar código</button>
          {limites.codigo.some((limite) => limite) && (
            <p style={{ color: '#e43e33', fontSize: 12 }}>Um dos códigos atingiu o limite de 20 caracteres!</p>
          )}
        </div>
        {limites.empresa && (<p style={{ color: '#e43e33', fontSize: 12 }}>Limite de 20 caracteres atingido!</p>)}
        {limites.filial && (<p style={{ color: '#e43e33', fontSize: 12 }}>Limite de 20 caracteres atingido!</p>)}
        {limites.descricao && (<p style={{ color: '#e43e33', fontSize: 12 }}>Limite de 50 caracteres atingido!</p>)}
        <button type="button" onClick={handleCancelar} style={{ fontSize: 12, padding: '4px 12px' }}>Cancelar</button>
        <button type="submit" style={{ fontSize: 12, padding: '4px 12px' }}>Salvar</button>
      </FormCad>
      {/* Modais de seleção */}
      {showModalEmpresa && (
        <SelectModal
          title="Selecionar Empresa"
          url="http://159.65.242.223:8003/api/v1/empresa/"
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
          url={`http://159.65.242.223:8003/api/v1/filial/?empresa=${form.empresa}`}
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
