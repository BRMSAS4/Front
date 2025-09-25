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
      alert('✅ Perfil cadastrado com sucesso!');
      console.log('Resposta da API:', resultado.data);
    } else {
      alert(`❌ Erro ao cadastrar Perfil: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
    }
  };

  return (
  <>
  <form onSubmit={handleSubmit} className="container mt-4">
      <h3>Amarração Grupo x Usuário</h3>

      <div className="d-flex gap-2 mb-3">
  <InputForm label="Empresa" name="empresa" value={form.empresa} onChange={handleChange} maxLength={2} onSearch={() => setShowModalEmpresa(true)} flex={undefined} />
  <InputForm label="Filial" name="filial" value={form.filial} onChange={handleChange} maxLength={4} onSearch={() => setShowModalFilial(true)} flex={undefined} />
        <InputForm label="Nome do Perfil" name="usuario" value={form.usuario} onChange={handleChange} flex={undefined} maxLength={undefined} onSearch={undefined} />
        
        <div style={{ marginTop: '-rem', display: 'flex', justifyContent: 'center',}}>
          <BotaoPadrao label="Buscar Grupos" type="button" onClick={buscarGrupos} />
        </div>

      </div>

        <div className="d-flex gap-3 mb-4" style={{ width: '100%' }}>
          <div style={{ flex: 1 }}>
            <strong>Disponíveis</strong>
            <ul
              className="list-group mt-2"
              style={{
                maxHeight: '400px',
                overflowY: 'auto',
                height: '100%',
                minHeight: '300px',
                fontSize: '1rem'
              }}
            >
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

          <div style={{ flex: 1 }}>
            <strong>Selecionados</strong>
            <ul
              className="list-group mt-2"
              style={{
                maxHeight: '400px',
                overflowY: 'auto',
                height: '100%',
                minHeight: '300px',
                fontSize: '1rem'
              }}
            >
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
  <BotaoPadrao label="Salvar" type="submit" onClick={undefined} />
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
