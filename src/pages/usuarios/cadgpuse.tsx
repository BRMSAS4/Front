'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api/apiClient';
import { apiGet } from '@/services/api/apiGet';
import { refreshTokenIfNeeded } from '@/services/auth';
import { useUserContext } from '@/contexts/UserContext';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import InputForm from '@/components/Form/InputForm';
import SelectModal from '@/components/GetApi/ModalGet';

interface Empresa { id: number; codigo: string; nome_fantasia: string; }
interface Filial { id: number; codigo: string; nome_fantasia: string; }
interface Perfil { filial: string; codigo: string; descricao: string; status: string; }

export default function CadAmarracao() {
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const router = useRouter();
  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [filiais, setFiliais] = useState<Filial[]>([]);
  const [form, setForm] = useState({ empresa: '', filial: '', grupo: '', perfil: [] as string[] });

  const [limites, setLimites] = useState<{ [key: string]: boolean }>({});

  const [gruposDisponiveis, setGruposDisponiveis] = useState<Perfil[]>([]);
  const [gruposSelecionados, setGruposSelecionados] = useState<Perfil[]>([]);

  useEffect(() => {
    setForm(prev => ({ ...prev, empresa: empresaSelecionada, filial: filialSelecionada }));
  }, [empresaSelecionada, filialSelecionada]);

  // Dispara a busca de grupos automaticamente quando empresa e filial estão preenchidos
  useEffect(() => {
    if (form.empresa && form.filial) {
      buscarGrupos();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [form.empresa, form.filial]);

  useEffect(() => {
    const validarToken = async () => {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        alert('Sessão expirada. Faça login novamente.');
        router.push('/');
        return;
      }
      const data = await apiGet<{ results: Empresa[] }>('http://159.65.242.223:8003/api/v1/empresa/');
      if (data?.results) setEmpresas(data.results);
    };
    validarToken();
  }, [router]);

  useEffect(() => {
    if (form.empresa) {
      apiGet<{ results: Filial[] }>(`http://159.65.242.223:8003/api/v1/filial/?empresa=${form.empresa}`)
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

  const buscarGrupos = async () => {
    if (!form.empresa || !form.filial) {
      alert('Preencha empresa e filial primeiro.');
      return;
    }
    const resultado = await apiClient.get(`/perfil-group/?empresa=${form.empresa}&filial=${form.filial}`);
    if (!resultado.success) {
      alert(`❌ Erro: ${resultado.error}`);
      return;
    }
    setGruposDisponiveis(resultado.data?.results || []);
  };

  const adicionarGrupo = (perfil: Perfil) => {
    setGruposSelecionados(prev => [...prev, perfil]);
    setGruposDisponiveis(prev => prev.filter(g => g.codigo !== perfil.codigo));
    setForm(prev => ({
      ...prev,
      perfil: [...prev.perfil, perfil.codigo],
    }));
  };

  const removerGrupo = (perfil: Perfil) => {
    setGruposSelecionados(prev => prev.filter(g => g.codigo !== perfil.codigo));
    setGruposDisponiveis(prev => [...prev, perfil]);
    setForm(prev => ({
      ...prev,
      perfil: prev.perfil.filter(cod => cod !== perfil.codigo),
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log(form)
    const resultado = await apiClient.post('/perfil-group-acesso/', form);

    if (resultado.success) {
      alert('✅ Perfil cadastrado com sucesso!');
      console.log('Resposta da API:', resultado.data);
    } else {
      alert(`❌ Erro ao cadastrar Perfil: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
    }
  };

  return (
  <>
    <form
      onSubmit={handleSubmit}
      className="container mt-4"
      style={{
        background: 'linear-gradient(90deg, #f5f7fa 0%, #c3cfe2 100%)',
        borderRadius: '12px',
        boxShadow: '0 2px 12px #0001',
        padding: '2rem',
        maxWidth: 900,
        margin: '0 auto',
        fontFamily: 'Arial, sans-serif'
      }}
    >
      <h3 style={{
        fontSize: '2rem',
        fontWeight: 'bold',
        color: '#111111',
        marginBottom: '2rem',
        letterSpacing: 1,
        textShadow: '0 2px 8px #1976d222'
      }}>
        Amarração de Perfis a Grupos:
      </h3>

      <div className="d-flex gap-2 mb-3" style={{
        gap: '0.7rem',
        marginBottom: '1.5rem',
        flexWrap: 'wrap'
      }}>
        <InputForm
          label="Empresa"
          name="empresa"
          value={form.empresa}
          onChange={handleChange}
          maxLength={2}
          onSearch={() => setShowModalEmpresa(true)}
          flex={undefined}
          style={{
            padding: '0.4rem 0.7rem',
            borderRadius: '6px',
            border: '1px solid #b0bec5',
            fontSize: '1rem',
            width: 100
          }}
        />
        <InputForm
          label="Filial"
          name="filial"
          value={form.filial}
          onChange={handleChange}
          maxLength={4}
          onSearch={() => setShowModalFilial(true)}
          flex={undefined}
          style={{
            padding: '0.4rem 0.7rem',
            borderRadius: '6px',
            border: '1px solid #b0bec5',
            fontSize: '1rem',
            width: 100
          }}
        />
        <InputForm
          label="Grupo"
          name="grupo"
          value={form.grupo}
          onChange={handleChange}
          flex={undefined}
          maxLength={undefined}
          onSearch={undefined}
          style={{
            padding: '0.4rem 0.7rem',
            borderRadius: '6px',
            border: '1px solid #b0bec5',
            fontSize: '1rem',
            width: 120
          }}
        />
        <div style={{ display: 'flex', alignItems: 'end' }}>
          <BotaoPadrao
            label="Buscar Grupos"
            type="button"
            onClick={buscarGrupos}
            style={{
              minWidth: '110px',
              height: '32px',
              fontSize: '0.95rem',
              padding: '0 12px',
              borderRadius: '6px'
            }}
          />
        </div>
      </div>

      <div className="d-flex gap-3 mb-4" style={{ width: '100%' }}>
        <div style={{
          flex: 1,
          background: '#fff',
          borderRadius: '8px',
          boxShadow: '0 2px 8px #0001',
          padding: '1rem'
        }}>
          <strong style={{ color: '#1976d2' }}>Disponíveis</strong>
          <ul className="list-group mt-2" style={{ maxHeight: '400px', overflowY: 'auto', minHeight: '300px', fontSize: '0.95rem' }}>
            {gruposDisponiveis.map((g, idx) => (
              <li key={idx} className="list-group-item d-flex justify-content-between align-items-center">
                {g.codigo} - {g.descricao}
                <button type="button" className="btn btn-sm btn-primary" onClick={() => adicionarGrupo(g)}>»</button>
              </li>
            ))}
            {gruposDisponiveis.length === 0 && (
              <li className="list-group-item text-muted">Nenhum grupo disponível</li>
            )}
          </ul>
        </div>

        <div style={{
          flex: 1,
          background: '#fff',
          borderRadius: '8px',
          boxShadow: '0 2px 8px #0001',
          padding: '1rem'
        }}>
          <strong style={{ color: '#1976d2' }}>Selecionados</strong>
          <ul className="list-group mt-2" style={{ maxHeight: '400px', overflowY: 'auto', minHeight: '300px', fontSize: '0.95rem' }}>
            {gruposSelecionados.map((g, idx) => (
              <li key={idx} className="list-group-item d-flex justify-content-between align-items-center">
                {g.codigo} - {g.descricao}
                <button type="button" className="btn btn-sm btn-secondary" onClick={() => removerGrupo(g)}>«</button>
              </li>
            ))}
            {gruposSelecionados.length === 0 && (
              <li className="list-group-item text-muted">Nenhum grupo selecionado</li>
            )}
          </ul>
        </div>
      </div>

      <div className="d-flex justify-content-end">
        <BotaoPadrao
          label="Salvar"
          type="submit"
          onClick={undefined}
          style={{
            minWidth: '90px',
            height: '32px',
            fontSize: '0.95rem',
            padding: '0 12px',
            borderRadius: '6px'
          }}
        />
      </div>
    </form>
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
  </>
  );
}
