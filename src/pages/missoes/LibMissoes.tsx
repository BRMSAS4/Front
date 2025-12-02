'use client';
import { useState, useEffect, FormEvent, SetStateAction } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';
import { refreshTokenIfNeeded } from '@/services/auth';
import { Button } from 'react-bootstrap';
import InputForm from '@/components/Form/InputForm';
import axios from 'axios';

// Tipos
interface Dado {
  selecionado?: boolean;
  empresa_codigo: string;
  filial_codigo: string;
  numero: string;
  ativo: boolean;
  tipo?: string;
  prioridade?: string;
  missao_numero?: string;
  usuario_id?: number;
  usuario_nome?: string;
}

interface FormData {
  empresa: string;
  filial: string;
  pedido: string;
  prioridade: string;
  usuario?: string;
}

    // Componente auxiliar para buscar usuários direto no select
function UsuarioSelect({ empresa, filial, onSelectUsuario }: any) {
  const [usuarios, setUsuarios] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  const [mostrando, setMostrando] = useState(false); // controla se a lista aparece

  const buscarUsuarios = async () => {
    if (!empresa || !filial) {
      alert('Selecione Empresa e Filial antes de buscar usuários.');
      return;
    }

    setLoading(true);
    try {
      const res = await axios.get(
        `http://209.97.151.222:8003/api/v1/perfil/?empresa=${empresa}&filial=${filial}`
      );
      setUsuarios(res.data);
      setMostrando(true);
    } catch (err) {
      console.error(err);
      alert('Erro ao buscar usuários.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ marginTop: '1rem' }}>
      <button
        type="button"
        className="btn btn-outline-secondary"
        onClick={buscarUsuarios}
      >
        🔍 Buscar Usuários
      </button>

      {loading && <div>Carregando usuários...</div>}

      {mostrando && usuarios.length > 0 && (
        <ul style={{ listStyle: 'none', padding: 0, marginTop: '0.5rem' }}>
          {usuarios.map((u) => (
            <li
              key={u.id}
              onClick={() => onSelectUsuario(u)}
              style={{
                cursor: 'pointer',
                padding: '0.5rem',
                borderBottom: '1px solid #ddd',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            >
              <span>{u.id} - {u.username}</span>
              <button
                type="button"
                className="btn btn-sm btn-outline-primary"
                onClick={() => onSelectUsuario(u)}
              >
                Selecionar
              </button>
            </li>
          ))}
        </ul>
      )}

      {mostrando && usuarios.length === 0 && !loading && (
        <div style={{ padding: '0.5rem' }}>Nenhum usuário encontrado.</div>
      )}
    </div>
  );
}


export default function LibPed() {
  const { tema } = useTheme();
  const router = useRouter();
  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [indexUsuarioSelecionado, setIndexUsuarioSelecionado] = useState<number | null>(null);

  const [form, setForm] = useState<FormData>({
    empresa: '',
    filial: '',
    pedido: '',
    prioridade: '',
    usuario: '',
  });

  const [dados, setDados] = useState<Dado[]>([]);

  const ordemColunas: (keyof Dado)[] = [
    'selecionado',
    'empresa_codigo',
    'filial_codigo',
    'numero',
    'usuario_nome',
    'ativo',
  ];

  const nomesColunas: { [key: string]: string } = {
    selecionado: 'Salvar',
    empresa_codigo: 'Empresa',
    filial_codigo: 'Filial',
    numero: 'Número',
    usuario_nome: 'Usuário',
    ativo: 'Ativo',
  };

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    }));
  }, [empresaSelecionada, filialSelecionada]);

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

  const handleConsulta = async () => {
    try {
      const { empresa, filial, pedido, prioridade } = form;

      if (!empresa || !filial) {
        alert('Selecione empresa e filial antes de consultar.');
        return;
      }

      const endpoint = `/missoes/?empresa=${empresa}&filial=${filial}&tipo=${pedido}&prioridade=${prioridade}`;
      const resultado = await apiClient.get(endpoint);

      if (!resultado.success) {
        alert(`❌ Erro na consulta: ${resultado.error}`);
        return;
      }

      const json = resultado.data.results;

      if (!Array.isArray(json)) {
        alert('A resposta da API não é um array.');
        return;
      }

      const dadosFormatados: Dado[] = json.map((item: any) => ({
        selecionado: false,
        empresa_codigo: item.empresa_codigo,
        filial_codigo: item.filial_codigo,
        numero: String(item.numero),
        ativo: item.ativo,
        usuario_id: item.usuario_id ?? undefined,
        usuario_nome: item.usuario_nome ?? '',
      }));

      setDados(dadosFormatados);
    } catch (error) {
      console.error('Erro ao consultar API:', error);
      alert('Erro ao consultar API. Veja o console para detalhes.');
    }
  };

  const salvarUsuarioParaMissao = async (dado: Dado, id?: any) => {
    if (!dado.usuario_id && !dado.usuario_nome?.trim()) {
      alert('Informe ou selecione um usuário antes de salvar.');
      return;
    }

    const payload: any = {
      empresa: dado.empresa_codigo,
      filial: dado.filial_codigo,
    };

    if (dado.usuario_id) {
      payload.usuario = dado.usuario_id;
    } else {
      payload.usuario = dado.usuario_nome?.trim();
    }

    try {
      const resposta = await apiClient.post(`/missoes/${dado.numero}/atribuir_usuario/`, payload);

      if (resposta.success) {
        alert(`Missão ${dado.numero} atribuída com sucesso.`);
      } else {
        alert('Erro ao atribuir usuário: ' + resposta.error);
      }
    } catch (error) {
      console.error('Erro ao salvar:', error);
      alert('Erro ao salvar. Veja o console.');
    }
  };

  const handleSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    handleConsulta();
  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        padding: '2rem',
        gap: '1rem',
        color: '#1a1a1a',
      }}
    >
      <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold' }}>Atribuir Missões a Usuários</h1>

      <div className="row">
        <div className="col-xl-12">
          <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <InputForm
              label="Empresa"
              name="empresa"
              value={form.empresa}
              onChange={(e: any) => setForm((prev) => ({ ...prev, empresa: e.target.value }))} flex={undefined} maxLength={undefined} onSearch={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}            />
            <InputForm
              label="Filial"
              name="filial"
              value={form.filial}
              onChange={(e: any) => setForm((prev) => ({ ...prev, filial: e.target.value }))} flex={undefined} maxLength={undefined} onSearch={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}            />
            <InputForm
              label="Tipo Missão"
              name="pedido"
              value={form.pedido}
              onChange={(e: any) => setForm((prev) => ({ ...prev, pedido: e.target.value }))} flex={undefined} maxLength={undefined} onSearch={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}            />
            <InputForm
              label="Prioridade"
              name="prioridade"
              value={form.prioridade}
              onChange={(e: any) => setForm((prev) => ({ ...prev, prioridade: e.target.value }))} flex={undefined} maxLength={undefined} onSearch={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}            />
            <InputForm
              label="Usuário"
              name="usuario"
              value={form.usuario ?? ''}
              onChange={(e: any) => setForm((prev) => ({ ...prev, usuario: e.target.value }))} flex={undefined} maxLength={undefined} onSearch={undefined} placeholder={undefined} style={undefined} estiloColunas={undefined}            />
            <Button type="submit" className="btn btn-success">
              Consultar
            </Button>
          </div>
        </div>
      </div>

    {indexUsuarioSelecionado !== null && (
    <UsuarioSelect
        empresa={form.empresa}
        filial={form.filial}
        onSelectUsuario={(usuario: any) => {
        const novosDados = [...dados];
        novosDados[indexUsuarioSelecionado].usuario_id = usuario.id;
        novosDados[indexUsuarioSelecionado].usuario_nome = usuario.username;
        setDados(novosDados);
        salvarUsuarioParaMissao(novosDados[indexUsuarioSelecionado], usuario.id);
        setIndexUsuarioSelecionado(null);
        }}
    />
    )}



      <div style={{ width: '100%', overflowX: 'auto', marginTop: '1rem' }}>
        <table className="table table-striped table-bordered">
          <thead>
            <tr>
              {ordemColunas.map((coluna) => (
                <th key={String(coluna)}>{nomesColunas[coluna] || coluna}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {dados.map((dado, index) => (
              <tr key={index}>
                {ordemColunas.map((coluna) => {
                  if (coluna === 'selecionado') {
                    return (
                      <td key={String(coluna)}>
                        <button
                          type="button"
                          onClick={() => salvarUsuarioParaMissao(dado)}
                          style={{
                            background: 'none',
                            border: 'none',
                            cursor: 'pointer',
                            padding: 0,
                          }}
                        >
                          <img
                            src="/botao_salvar.png"
                            alt="Salvar"
                            style={{ width: '30px', height: '40px', objectFit: 'contain' }}
                          />
                        </button>
                      </td>
                    );
                  }

                  if (coluna === 'usuario_nome') {
                    return (
                      <td key={String(coluna)}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                          <input
                            type="text"
                            value={dado.usuario_nome ?? ''}
                            onChange={(e) => {
                              const novos = [...dados];
                              novos[index].usuario_nome = e.target.value;
                              novos[index].usuario_id = undefined;
                              setDados(novos);
                            }}
                            style={{
                              width: '100%',
                              backgroundColor: '#fff',
                              border: '1px solid #ccc',
                              padding: '4px 8px',
                              borderRadius: '4px',
                            }}
                          />
                          <button
                            type="button"
                            onClick={() => setIndexUsuarioSelecionado(index)}
                            style={{
                              background: 'none',
                              border: 'none',
                              padding: 0,
                              cursor: 'pointer',
                            }}
                            title="Pesquisar Usuário"
                          >
                            🔍
                          </button>
                        </div>
                      </td>
                    );
                  }

                  return <td key={String(coluna)}>{String((dado as any)[coluna] ?? '')}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </form>
  );
}
