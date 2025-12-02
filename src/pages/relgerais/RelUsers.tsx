'use client';
import { useState, useEffect } from 'react';
import { apiClient } from '@/services/api/apiClient';
import { Button, Modal } from 'react-bootstrap';
import { useUserContext } from '@/contexts/UserContext';
import { addNotification } from '@/components/Notificacao/notification';

import BotaoPadrao from '@/components/Button/BotaoPadrao';
import * as XLSX from 'xlsx';
import SelectModal from '@/components/GetApi/ModalGet';
import InputForm from '@/components/Form/InputForm';

interface Grupo {
  filial: string;
  codigo: string;
  descricao: string;
  status: string;
}

interface Usuario {
  id: string;
  empresa: string;
  filial: string;
  username: string;
  first_name: string | null;
  last_name: string | null;
  email: string;
  grupos: string[];
}

export default function RelUser() {
  const [tipo, setTipo] = useState<'grupos' | 'usuarios'>('grupos');
  const [usuarioSelecionado, setUsuarioSelecionado] = useState<Usuario | null>(null);
  const [dados, setDados] = useState<Usuario[] | Grupo[]>([]);
  const [gruposDisponiveis, setGruposDisponiveis] = useState<Grupo[]>([]);
  const [gruposSelecionados, setGruposSelecionados] = useState<Grupo[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [filtroGrupo, setFiltroGrupo] = useState('');
  const [filtroUsuario, setFiltroUsuario] = useState('');

  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [empresa, setEmpresa] = useState<string>(empresaSelecionada);
  const [filial, setFilial] = useState<string>(filialSelecionada);

  const handleConsulta = async () => {
    if (!empresa || !filial) {
      addNotification('warning', 'Atenção', 'Os campos Empresa e Filial são obrigatórios.');
      return;
    }

    let endpoint = tipo === 'grupos'
      ? `/perfil-group/?empresa=${empresa}&filial=${filial}`
      : `/accounts/users/?empresa=${empresa}&filial=${filial}`;

    const res = await apiClient.get(endpoint);
    if (!res.success) return addNotification('warning', 'Atenção', `❌ Erro: ${res.error}`);
    if (tipo === 'grupos') {
      let grupos = Array.isArray(res.data.results) ? res.data.results : [];
      if (filtroGrupo.trim()) {
        grupos = grupos.filter((g: Grupo) =>
          g.codigo?.toLowerCase().includes(filtroGrupo.toLowerCase()) ||
          g.descricao?.toLowerCase().includes(filtroGrupo.toLowerCase())
        );
      }
      setDados(grupos);
    } else {
      let usuarios = Array.isArray(res.data) ? res.data.filter((item: Usuario) => item.id && item.email) : [];
      if (filtroUsuario.trim()) {
        usuarios = usuarios.filter((u: Usuario) =>
          u.username?.toLowerCase().includes(filtroUsuario.toLowerCase()) ||
          u.email?.toLowerCase().includes(filtroUsuario.toLowerCase())
        );
      }
      setDados(usuarios);
    }
  };

  const exportarExcel = () => {
    const dadosExcel = tipo === 'grupos'
      ? (dados as Grupo[]).map(g => ({
          Filial: g.filial, Código: g.codigo, Descrição: g.descricao, Status: g.status,
        }))
      : (dados as Usuario[]).map(u => ({
          Empresa: u.empresa, Filial: u.filial, Usuário: u.username,
          Nome: `${u.first_name || ''} ${u.last_name || ''}`.trim(),
          Email: u.email, Grupos: u.grupos.join(', '),
        }));

    const ws = XLSX.utils.json_to_sheet(dadosExcel);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, tipo === 'grupos' ? 'Grupos' : 'Usuários');
    XLSX.writeFile(wb, `${tipo}_relatorio.xlsx`);
  };

  const abrirModalEdicao = async (u: Usuario) => {
    setUsuarioSelecionado(u);
    setGruposSelecionados(
      u.grupos.map(code => ({ filial: u.filial, codigo: code, descricao: code, status: '' }))
    );
    const res = await apiClient.get(`/perfil-group/?empresa=${u.empresa}&filial=${u.filial}`);
    if (res.success) {
      const all = res.data.results as Grupo[];
      const disponiveis = all.filter(g => !u.grupos.includes(g.codigo));
      setGruposDisponiveis(disponiveis);
    }
    setShowModal(true);
  };

  const moverParaSelecionados = (g: Grupo) => {
    setGruposDisponiveis(prev => prev.filter(x => x.codigo !== g.codigo));
    setGruposSelecionados(prev => [...prev, g]);
  };

  const moverParaDisponiveis = (g: Grupo) => {
    setGruposSelecionados(prev => prev.filter(x => x.codigo !== g.codigo));
    setGruposDisponiveis(prev => [...prev, g]);
  };

  const salvarGrupos = async () => {
    if (!usuarioSelecionado) return;
    const res = await apiClient.post(`/perfil-group-user/`, {
      empresa: usuarioSelecionado.empresa,
      filial: usuarioSelecionado.filial,
      usuario: usuarioSelecionado.username,
      grupo: gruposSelecionados.map(g => g.codigo),
    });
    if (res.success) {
      addNotification('success', 'Sucesso', '✅ Grupos atualizados!');
      setShowModal(false);
      handleConsulta();
    } else {
      addNotification('warning', 'Atenção', `❌ Erro: ${res.error}`);
    }
  };

  // Dispara a consulta automaticamente quando empresa e filial estão preenchidos
  useEffect(() => {
    if (empresa && filial) {
      handleConsulta();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [empresa, filial, tipo]);

  return (
    <div
      style={{
        background: 'linear-gradient(90deg, #f5f7fa 0%, #c3cfe2 100%)',
        minHeight: '100vh',
        fontFamily: 'Arial, sans-serif',
        padding: '2rem'
      }}
    >
      <div style={{
        maxWidth: 1200,
        margin: '0 auto',
        background: '#fff',
        borderRadius: '12px',
        boxShadow: '0 2px 12px #0001',
        padding: '2rem'
      }}>
        <h3 style={{
          fontSize: '2rem',
          fontWeight: 'bold',
          color: '#000000',
          marginBottom: '1rem',
          letterSpacing: 1,
          textShadow: '0 2px 8px #1976d222'
        }}>
          Relatório de {tipo === 'grupos' ? 'Grupos' : 'Usuários'}
        </h3>

        <div className="d-flex gap-2 mb-3" style={{ marginBottom: '1.5rem', gap: '0.7rem' }}>
          <select value={tipo} onChange={(e) => setTipo(e.target.value as any)} style={{
            padding: '0.4rem 0.7rem',
            borderRadius: '6px',
            border: '1px solid #b0bec5',
            fontSize: '1rem'
          }}>
            <option value="grupos">Grupos</option>
            <option value="usuarios">Usuários</option>
          </select>
          <InputForm
            label={<>
              <span style={{ fontWeight: 'bold', color: '#000' }}>Empresa</span>{' '}
              <span style={{ color: 'red' }}>*</span>
            </>}
            name="empresa"
            value={empresa}
            onChange={e => setEmpresa(e.target.value)}
            maxLength={2}
            onSearch={() => setShowModalEmpresa(true)}
            style={{
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              border: '1px solid #b0bec5',
              fontSize: '1rem',
              width: 100,
            }} placeholder={undefined} flex={undefined} estiloColunas={undefined}          />
          {showModalEmpresa && (
            <SelectModal
              title="Selecionar Empresa"
              url="http://209.97.151.222:8003/api/v1/empresa/"
              displayField={(item: { codigo: string; nome_fantasia: string }) => `${item.codigo} - ${item.nome_fantasia}`}
              onSelect={(empresaObj: { codigo: string }) => {
                setEmpresa(empresaObj.codigo);
                setFilial('');
                setShowModalEmpresa(false);
              }}
              onClose={() => setShowModalEmpresa(false)}
            />
          )}
          <InputForm
            label={<>
              <span style={{ fontWeight: 'bold', color: '#000' }}>Filial</span>{' '}
              <span style={{ color: 'red' }}>*</span>
            </>}
            name="filial"
            value={filial}
            onChange={e => setFilial(e.target.value)}
            maxLength={4}
            onSearch={() => {
              if (!empresa) {
                alert('Selecione primeiro uma empresa!');
                return;
              }
              setShowModalFilial(true);
            } }
            style={{
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              border: '1px solid #b0bec5',
              fontSize: '1rem',
              width: 100,
            }} placeholder={undefined} flex={undefined} estiloColunas={undefined}          />
          {showModalFilial && (
            <SelectModal
              title="Selecionar Filial"
              url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${empresa}`}
              displayField={(item: { codigo: string; nome_fantasia: string }) => `${item.codigo} - ${item.nome_fantasia}`}
              onSelect={(filialObj: { codigo: string }) => {
                setFilial(filialObj.codigo);
                setShowModalFilial(false);
              }}
              onClose={() => setShowModalFilial(false)}
            />
          )}
          {/* Filtro dinâmico após empresa/filial */}
          {tipo === 'grupos' ? (
            <InputForm
              label="Filtro Grupo"
              name="filtroGrupo"
              value={filtroGrupo}
              onChange={e => setFiltroGrupo(e.target.value)}
              maxLength={20}
              flex={undefined}
              style={{
                padding: '0.4rem 0.7rem',
                borderRadius: '6px',
                border: '1px solid #b0bec5',
                fontSize: '1rem',
                width: 140
              }} placeholder={undefined} estiloColunas={undefined} onSearch={undefined}            />
          ) : (
            <InputForm
                label="Filtro Usuário"
                name="filtroUsuario"
                value={filtroUsuario}
                onChange={e => setFiltroUsuario(e.target.value)}
                maxLength={20}
                flex={undefined}
                style={{
                  padding: '0.4rem 0.7rem',
                  borderRadius: '6px',
                  border: '1px solid #b0bec5',
                  fontSize: '1rem',
                  width: 140
                }} placeholder={undefined} estiloColunas={undefined} onSearch={undefined}            />
          )}
          <BotaoPadrao
            onClick={handleConsulta}
            label="Consultar"
            tipo='verde'
            style={{
              minWidth: '80px',
              height: '32px',
              fontSize: '0.95rem',
              padding: '0 12px',
              borderRadius: '6px'
            }}
          />
          {dados.length > 0 && (
            <BotaoPadrao
              onClick={exportarExcel}
              label="Exportar Excel"
              tipo='success'
              style={{
                minWidth: '120px',
                height: '32px',
                fontSize: '0.95rem',
                padding: '0 12px',
                borderRadius: '6px'
              }}
            />
          )}
        </div>

        <div style={{
          overflowX: 'auto',
          background: '#fff',
          borderRadius: '8px',
          boxShadow: '0 2px 8px #0001',
          padding: '1rem'
        }}>
          <table className="table table-bordered table-striped" style={{
            fontSize: '0.95rem',
            minWidth: '900px',
            borderRadius: '8px',
            overflow: 'hidden'
          }}>
            <thead>
              {tipo === 'grupos' ? (
                <tr>

                </tr>
              ) : (
                <tr>
    
                </tr>
              )}
            </thead>
            <tbody>
              {tipo === 'grupos' ? (
                (dados as Grupo[]).map((g) => (
                  <tr key={g.codigo}>
                    <td>{g.filial || '-'}</td>
                    <td>{g.codigo || '-'}</td>
                    <td>{g.descricao || '-'}</td>
                    <td>{g.status === '0' ? 'Ativo' : 'Inativo'}</td>
                    <td>
                      <button
                        disabled
                        className="btn btn-sm btn-light"
                        title="Edição não disponível"
                      >
                        <img
                          src="/editar.svg"
                          alt="Editar"
                          style={{
                            width: '50px',
                            height: '20px',
                            objectFit: 'contain',
                            filter: 'drop-shadow(0 0 2px #ffffff)',
                          }}
                        />
                      </button>
                    </td>
                  </tr>
                ))
              ) : (
                (dados as Usuario[]).map((u) => (
                  <tr key={u.username}>
                    <td>{u.empresa || '-'}</td>
                    <td>{u.filial || '-'}</td>
                    <td>{u.username || '-'}</td>
                    <td>{`${u.first_name || ''} ${u.last_name || ''}`.trim()}</td>
                    <td>{u.email || '-'}</td>
                    <td>{u.grupos?.length ? u.grupos.join(', ') : '-'}</td>
                    <td>
                      <button
                        onClick={() => abrirModalEdicao(u)}
                        style={{ background: 'none', border: 'none' }}
                        title="Editar Grupos"
                      >
                        <img
                          src="/editar.svg"
                          alt="Editar"
                          style={{
                            width: '50px',
                            height: '20px',
                            objectFit: 'contain',
                            filter: 'drop-shadow(0 0 2px #ffffff)',
                          }}
                        />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <Modal show={showModal} onHide={() => setShowModal(false)} size="lg" centered>
          <Modal.Header closeButton style={{ background: '#e3f2fd' }}>
            <Modal.Title style={{ color: '#070707', fontWeight: 'bold' }}>
              Editar Grupos de ({usuarioSelecionado?.username}):
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="d-flex gap-4">
              <div style={{ flex: 1 }}>
                <strong>Disponíveis</strong>
                <ul className="list-group mt-2" style={{ maxHeight: '300px', overflowY: 'auto', fontSize: '0.95rem' }}>
                  {gruposDisponiveis.map(g => (
                    <li key={g.codigo} className="list-group-item d-flex justify-content-between align-items-center">
                      {g.codigo} – {g.descricao}
                      <button className="btn btn-sm btn-primary" onClick={() => moverParaSelecionados(g)}>»</button>
                    </li>
                  ))}
                  {!gruposDisponiveis.length && <li className="list-group-item text-muted">Nenhum</li>}
                </ul>
              </div>
              <div style={{ flex: 1 }}>
                <strong>Selecionados</strong>
                <ul className="list-group mt-2" style={{ maxHeight: '300px', overflowY: 'auto', fontSize: '0.95rem' }}>
                  {gruposSelecionados.map(g => (
                    <li key={g.codigo} className="list-group-item d-flex justify-content-between align-items-center">
                      {g.codigo} – {g.descricao}
                      <button className="btn btn-sm btn-secondary" onClick={() => moverParaDisponiveis(g)}>«</button>
                    </li>
                  ))}
                  {!gruposSelecionados.length && <li className="list-group-item text-muted">Nenhum</li>}
                </ul>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer style={{ background: '#e3f2fd' }}>
            <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
            <Button variant="primary" onClick={salvarGrupos}>Salvar</Button>
          </Modal.Footer>
        </Modal>
      </div>
    </div>
  );
}
