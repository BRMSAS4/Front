'use client';
import { useState, ChangeEvent, useEffect } from 'react';
import FormCad from '@/components/Form/FormCad';
import SelectModal from '@/components/GetApi/ModalGet';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import { useUserContext } from '@/contexts/UserContext';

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

export default function CadastroArmazem() {
  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [form, setForm] = useState({
    empresa: empresaSelecionada || '',
    filial: filialSelecionada || '',
    codigo: '',
    descricao: '',
  });

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem('accessToken');

      if (!token) {
        alert('❌ Usuário não autenticado. Faça login novamente.');
        return;
      }

      console.log('Enviando dados:', form);

      const response = await fetch('http://159.65.242.223:8003/api/v1/armazem/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form), // Envia o form diretamente como payload
      });

      if (response.ok) {
        alert('✅ Armazém cadastrado com sucesso!');
        setForm({
          empresa: '',
          filial: '',
          codigo: '',
          descricao: '',
        });
      } else {
        const errorData = await response.json();
        alert(`❌ Erro ao cadastrar Armazém: ${errorData.message || 'Verifique os dados.'}`);
      }
    } catch (error) {
      console.error('Erro ao enviar os dados:', error);
      alert('❌ Erro ao enviar os dados. Verifique o console para mais detalhes.');
    }
  };

  // Atualiza empresa/filial do contexto quando mudam
  // Isso garante que ao trocar no contexto, o form é atualizado
  // (útil para navegação entre empresas/filiais)
  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      empresa: empresaSelecionada || '',
      filial: filialSelecionada || '',
    }));
  }, [empresaSelecionada, filialSelecionada]);

  return (
    <FormCad
      fields={[
        {
          name: 'empresa',
          label: 'Empresa',
          value: form.empresa,
          onChange: handleChange,
          type: 'text',
          autoComplete: 'off',
          maxLength: 2,
          onSearch: () => setShowModalEmpresa(true),
        },
        {
          name: 'filial',
          label: 'Filial',
          value: form.filial,
          onChange: handleChange,
          type: 'text',
          autoComplete: 'off',
          maxLength: 4,
          onSearch: () => {
            if (!form.empresa) {
              alert('Selecione primeiro uma empresa!');
              return;
            }
            setShowModalFilial(true);
          },
        },
        {
          name: 'codigo',
          label: 'Código',
          value: form.codigo,
          onChange: handleChange,
          type: 'text',
          autoComplete: 'off',
        },
        {
          name: 'descricao',
          label: 'Descrição',
          value: form.descricao,
          onChange: handleChange,
          type: 'text',
          autoComplete: 'off',
        },
      ]}
      onSubmit={handleSubmit}
      caminho="cadastro > armazém"
    >
      {/* SelectModal para Empresa */}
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

      {/* SelectModal para Filial */}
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

      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
        <BotaoPadrao
          label="Cancelar"
          onClick={() => setForm({
            empresa: '',
            filial: '',
            codigo: '',
            descricao: '',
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