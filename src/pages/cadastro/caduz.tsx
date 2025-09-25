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
import BotaoPadrao from '@/components/Button/BotaoPadrao';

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

interface Uz {
  id: number;
  numero: number;
  ativo: boolean;
  // ...outros campos...
}

interface FormData {
  empresa: string;
  filial: string;
  uz?: string;
}

export default function CadastroUz() {
  const { tema } = useTheme();
  //const isEscuro = tema === 'escuro';
  const router = useRouter();
  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [showModalUz, setShowModalUz] = useState(false);

  const [form, setForm] = useState<FormData>({
    empresa: empresaSelecionada || '',
    filial: filialSelecionada || '',
    uz: '',
  });

  const [uzCriados, setUzCriados] = useState<number[]>([]);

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

    console.log('Dados a serem enviados:', form);

    try {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        alert('Sessão expirada. Faça login novamente.');
        router.push('/');
        return;
      }

      const resultado = await apiClient.post('/unitizador/', {
        ...form,
        token,
      });

      if (!resultado) {
        console.error("Erro: O retorno da API está indefinido ou nulo.");
        alert("❌ Erro ao conectar com o servidor. O retorno da API está vazio.");
        return;
      }

      console.log("Retorno completo da API:", resultado);

      if (!resultado.success) {
        alert(`❌ Erro ao cadastrar Uz: ${resultado.error || "Erro desconhecido"}`);
        console.error('Detalhe do erro:', resultado.detail);
        return;
      }

      alert('✅ Uz cadastrada com sucesso!');
      console.log('Resposta da API:', resultado.data);

      // Adiciona o número retornado pela API na lista
      if (resultado.data && resultado.data.numero) {
        setUzCriados(prev => [...prev, resultado.data.numero]);
      }
    } catch (error) {
      if (error instanceof Error) {
        console.error("Erro ao enviar requisição:", error);
        alert(`❌ Erro ao conectar com o servidor. Detalhes: ${error.message}`);
      } else {
        console.error("Erro desconhecido ao enviar requisição:", error);
        alert("❌ Erro ao conectar com o servidor. Verifique os logs para mais detalhes.");
      }
    }
  };


  return (
    <FormCad
      fields={[
        {
          name: 'empresa',
          label: 'Empresa',
          value: form.empresa,
          onChange: handleChange,
          type: 'text',
          maxLength: 2,
          onSearch: () => setShowModalEmpresa(true),
        },
        {
          name: 'filial',
          label: 'Filial',
          value: form.filial,
          onChange: handleChange,
          type: 'text',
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
          name: 'uz',
          label: 'Consulta Unitizador',
          value: form.uz || '',
          onChange: handleChange,
          type: 'text',
          maxLength: 10,
          onSearch: () => {
            if (!form.empresa || !form.filial) {
              alert('Selecione primeiro empresa e filial!');
              return;
            }
            setShowModalUz(true);
          },
        },
      ]}
      onSubmit={handleSubmit}
      caminho="cadastro > unitizador"
    >
      <div style={{ display: 'flex', alignItems: 'flex-start', gap: '32px' }}>
        <div style={{ flex: 1 }}>
          {showModalEmpresa && (
            <SelectModal
              title="Selecionar Empresa"
              url="http://159.65.242.223:8003/api/v1/empresa/"
              displayField={(item: Empresa) => `${item.codigo} - ${item.nome_fantasia}`}
              onSelect={(empresa: Empresa) => {
                setForm((prev) => ({ ...prev, empresa: empresa.codigo, filial: '' }));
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
                setForm((prev) => ({ ...prev, filial: filial.codigo }));
                setShowModalFilial(false);
              }}
              onClose={() => setShowModalFilial(false)}
            />
          )}
          {showModalUz && (
            <SelectModal
              title="Selecionar Unitizador"
              url={`http://159.65.242.223:8003/api/v1/unitizador/?empresa=${form.empresa}&filial=${form.filial}`}
              displayField={(item: Uz) => `Número: ${item.numero}`}
              onSelect={(uz: Uz) => {
                setForm((prev) => ({ ...prev, uz: uz.numero.toString() }));
                setShowModalUz(false);
              }}
              onClose={() => setShowModalUz(false)}
            />
          )}
          <div style={{ minWidth: '180px' }}>
          <h4 style={{ marginBottom: 'px' }}>Criados:</h4>
          <ul style={{ paddingLeft: '16px', margin: 0 }}>
            {uzCriados.length === 0 && (
              <li style={{ color: '#888' }}>Nenhum cadastrado</li>
            )}
            {uzCriados.map((num, idx) => (
              <li key={idx}>Unitizador: {num}</li>
            ))}
          </ul>
        </div>
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '16px', marginTop: '16px' }}>
            <BotaoPadrao
              label="Cancelar"
              onClick={() => setForm({ empresa: '', filial: '' })}
              tipo="vermelho"
            />
            <BotaoPadrao
              label="Salvar"
              type="submit"
              onClick={undefined}
              tipo="verde"
            />
          </div>
        </div>
  
      </div>
    </FormCad>
  );
}
