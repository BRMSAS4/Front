'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api/apiClient';
import { apiGet } from '@/services/api/apiGet';
import { refreshTokenIfNeeded } from '@/services/auth';
import { useUserContext } from '@/contexts/UserContext';
import { addNotification } from '@/components/Notificacao/notification';

import BotaoPadrao from '@/components/Button/BotaoPadrao';
import InputForm from '@/components/Form/InputForm';
import SelectModal from '@/components/GetApi/ModalGet';

interface Empresa { id: number; codigo: string; nome_fantasia: string; }
interface Filial { id: number; codigo: string; nome_fantasia: string; }
interface Grupo { filial: string; codigo: string; descricao: string; status: string; }

export default function CadPerfil() {
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const router = useRouter();
  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [filiais, setFiliais] = useState<Filial[]>([]);
  const [form, setForm] = useState({ empresa: '', filial: '', usuario: '', grupo: [] as string[] });
  const [limites, setLimites] = useState<{ [key: string]: boolean }>({});

  const [gruposDisponiveis, setGruposDisponiveis] = useState<Grupo[]>([]);
  const [gruposSelecionados, setGruposSelecionados] = useState<Grupo[]>([]);

  useEffect(() => {
    setForm(prev => ({ ...prev, empresa: empresaSelecionada, filial: filialSelecionada }));
  }, [empresaSelecionada, filialSelecionada]);

  useEffect(() => {
    const validarToken = async () => {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        addNotification('danger', 'Sessão expirada', 'Faça login novamente.');
        router.push('/');
        return;
      }
      const data = await apiGet<{ results: Empresa[] }>('http://209.97.151.222:8003/api/v1/empresa/');
      if (data?.results) setEmpresas(data.results);
    };
    validarToken();
  }, [router]);

  useEffect(() => {
    if (form.empresa) {
      apiGet<{ results: Filial[] }>(`http://209.97.151.222:8003/api/v1/filial/?empresa=${form.empresa}`)
        .then(data => { if (data?.results) setFiliais(data.results); });
    } else {
      setFiliais([]);
    }
  }, [form.empresa]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, maxLength } = e.target;
    setForm(prev => ({ ...prev, [name]: value }));
    setLimites(prev => ({
      ...prev,
      [name]: maxLength !== -1 && value.length >= maxLength,
    }));
  };

  const buscarPerfis = async () => {
    if (!form.empresa || !form.filial) {
      addNotification('warning', 'Atenção', 'Preencha empresa e filial primeiro.');
      return;
    }
    const resultado = await apiClient.get(`/perfil/?empresa=${form.empresa}&filial=${form.filial}`);
    if (!resultado.success) {
      addNotification('danger', 'Erro', `❌ Erro: ${resultado.error}`);
      return;
    }
    setGruposDisponiveis(resultado.data?.results || []);
  };
  

  const buscarGrupos = async () => {
    if (!form.empresa || !form.filial) {
      addNotification('warning', 'Atenção', 'Preencha empresa e filial primeiro.');
      return;
    }
    const resultado = await apiClient.get(`/perfil-group/?empresa=${form.empresa}&filial=${form.filial}`);
    if (!resultado.success) {
      addNotification('danger', 'Erro', `❌ Erro: ${resultado.error}`);
      return;
    }
    setGruposDisponiveis(resultado.data?.results || []);
  };

  const adicionarGrupo = (grupo: Grupo) => {
    setGruposSelecionados(prev => [...prev, grupo]);
    setGruposDisponiveis(prev => prev.filter(g => g.codigo !== grupo.codigo));
    setForm(prev => ({
      ...prev,
      grupo: [...prev.grupo, grupo.codigo],
    }));
  };

  const removerGrupo = (grupo: Grupo) => {
    setGruposSelecionados(prev => prev.filter(g => g.codigo !== grupo.codigo));
    setGruposDisponiveis(prev => [...prev, grupo]);
    setForm(prev => ({
      ...prev,
      grupo: prev.grupo.filter(cod => cod !== grupo.codigo),
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const resultado = await apiClient.post('/perfil-group-user/', form );

    //console.log(form)

    if (resultado.success) {
      addNotification('success', 'Sucesso', '✅ Perfil cadastrado com sucesso!');
      console.log('Resposta da API:', resultado.data);
    } else {
      addNotification('danger', 'Erro', `❌ Erro ao cadastrar Perfil: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
    }
  };

  return (
  <>
    <form
      onSubmit={handleSubmit}
      style={{
        background: '#fff',
        borderRadius: '8px',
        boxShadow: '0 2px 8px rgba(0, 0, 0, 0.1)',
        padding: '1.5rem',
        maxWidth: '900px',
        margin: '2rem auto',
        fontFamily: 'Arial, sans-serif',
      }}
    >
      <h3 style={{
        fontSize: '1.5rem',
        fontWeight: 'bold',
        color: '#333',
        marginBottom: '1.5rem',
        textAlign: 'center',
      }}>
        Amarração Grupo x Usuário
      </h3>

      <div style={{
        display: 'flex',
        flexWrap: 'wrap',
        gap: '1rem',
        marginBottom: '1.5rem',
      }}>
        <InputForm
          label={
            <>
              <span style={{ fontWeight: 'bold', color: '#000' }}>Empresa</span>{' '}
              <span style={{ color: 'red' }}>*</span>
            </>
          }
          name="empresa"
          value={form.empresa}
          onChange={handleChange}
          maxLength={2}
          onSearch={() => setShowModalEmpresa(true)}
          style={{
            flex: '1 1 150px',
            padding: '0.5rem',
            borderRadius: '6px',
            border: '1px solid #ccc',
            fontSize: '1rem',
          }}
        />
        <InputForm
          label={
            <>
              <span style={{ fontWeight: 'bold', color: '#000' }}>Filial</span>{' '}
              <span style={{ color: 'red' }}>*</span>
            </>
          }
          name="filial"
          value={form.filial}
          onChange={handleChange}
          maxLength={4}
          onSearch={() => setShowModalFilial(true)}
          style={{
            flex: '1 1 150px',
            padding: '0.5rem',
            borderRadius: '6px',
            border: '1px solid #ccc',
            fontSize: '1rem',
          }}
        />
        <InputForm
          label="Nome do Usuário"
          name="usuario"
          value={form.usuario}
          onChange={handleChange}
          style={{
            flex: '1 1 200px',
            padding: '0.5rem',
            borderRadius: '6px',
            border: '1px solid #ccc',
            fontSize: '1rem',
          }}
        />
        <BotaoPadrao
          label="Buscar Grupos"
          type="button"
          onClick={buscarGrupos}
          style={{
            flex: '1 1 150px',
            height: '40px',
            fontSize: '1rem',
            borderRadius: '6px',
          }}
        />
      </div>

      <div style={{
        display: 'flex',
        gap: '1rem',
        marginBottom: '1.5rem',
      }}>
        <div style={{
          flex: 1,
          background: '#f9f9f9',
          borderRadius: '6px',
          padding: '1rem',
          boxShadow: '0 1px 4px rgba(0, 0, 0, 0.1)',
        }}>
          <strong style={{ color: '#1976d2' }}>Disponíveis</strong>
          <ul style={{
            marginTop: '1rem',
            maxHeight: '300px',
            overflowY: 'auto',
            listStyle: 'none',
            padding: 0,
          }}>
            {gruposDisponiveis.map((g, idx) => (
              <li key={idx} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.5rem',
                borderBottom: '1px solid #eee',
              }}>
                <span>{g.codigo} - {g.descricao}</span>
                <button
                  type="button"
                  onClick={() => adicionarGrupo(g)}
                  style={{
                    background: '#1976d2',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '0.3rem 0.6rem',
                    cursor: 'pointer',
                  }}
                >
                  »
                </button>
              </li>
            ))}
            {gruposDisponiveis.length === 0 && (
              <li style={{ color: '#999', textAlign: 'center', padding: '0.5rem' }}>
                Nenhum grupo disponível
              </li>
            )}
          </ul>
        </div>

        <div style={{
          flex: 1,
          background: '#f9f9f9',
          borderRadius: '6px',
          padding: '1rem',
          boxShadow: '0 1px 4px rgba(0, 0, 0, 0.1)',
        }}>
          <strong style={{ color: '#1976d2' }}>Selecionados</strong>
          <ul style={{
            marginTop: '1rem',
            maxHeight: '300px',
            overflowY: 'auto',
            listStyle: 'none',
            padding: 0,
          }}>
            {gruposSelecionados.map((g, idx) => (
              <li key={idx} style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '0.5rem',
                borderBottom: '1px solid #eee',
              }}>
                <span>{g.codigo} - {g.descricao}</span>
                <button
                  type="button"
                  onClick={() => removerGrupo(g)}
                  style={{
                    background: '#999',
                    color: '#fff',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '0.3rem 0.6rem',
                    cursor: 'pointer',
                  }}
                >
                  «
                </button>
              </li>
            ))}
            {gruposSelecionados.length === 0 && (
              <li style={{ color: '#999', textAlign: 'center', padding: '0.5rem' }}>
                Nenhum grupo selecionado
              </li>
            )}
          </ul>
        </div>
      </div>

      <div style={{ textAlign: 'right' }}>
        <BotaoPadrao
          label="Salvar"
          type="submit"
          style={{
            background: '#1976d2',
            color: '#fff',
            border: 'none',
            borderRadius: '6px',
            padding: '0.5rem 1rem',
            cursor: 'pointer',
          }}
        />
      </div>
    </form>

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
  </>
  );
}
