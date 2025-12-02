'use client';
import { useState } from 'react';
import { apiClient } from '@/services/api/apiClient';
import { Button, Modal } from 'react-bootstrap';
import { useUserContext } from '@/contexts/UserContext';
import * as XLSX from 'xlsx';
import BotaoPadrao from '@/components/Button/BotaoPadrao';

interface Grupo {
  filial: string;
  codigo: string;
  descricao: string;
  status: string;
}

interface Usuario {
  empresa: string;
  filial: string;
  username: string;
  first_name: string | null;
  last_name: string | null;
  email: string;
  grupos: string[];
}

export default function Relatorio() {
  const [tipo, setTipo] = useState<'grupos' | 'usuarios'>('grupos');
  const [usuarioSelecionado, setUsuarioSelecionado] = useState<Usuario | null>(null);
  const [dados, setDados] = useState<Usuario[] | Grupo[]>([]);
  const [gruposDisponiveis, setGruposDisponiveis] = useState<Grupo[]>([]);
  const [gruposSelecionados, setGruposSelecionados] = useState<Grupo[]>([]);
  const [showModal, setShowModal] = useState(false);

  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [empresa, setEmpresa] = useState<string>(empresaSelecionada);
  const [filial, setFilial] = useState<string>(filialSelecionada);

  const handleConsulta = async () => {
    const endpoint = tipo === 'grupos'
      ? `/perfil-group/?empresa=${empresa}&filial=${filial}`
      : `/accounts/users/?empresa=${empresa}&filial=${filial}`;

    const res = await apiClient.get(endpoint);
    if (!res.success) return alert(`❌ Erro: ${res.error}`);
    if (tipo === 'grupos') {
      setDados(res.data.results || []);
    } else {
      setDados(res.data.filter((item: any) => item.id && item.email));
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
      alert('✅ Grupos atualizados!');
      setShowModal(false);
      handleConsulta();
    } else {
      alert(`❌ Erro: ${res.error}`);
    }
  };

  return (
    <div className="container mt-4">
      <h3>Relatório de {tipo === 'grupos' ? 'Grupos' : 'Usuários'}</h3>

      <div className="d-flex gap-2 mb-3">
        <select value={tipo} onChange={(e) => setTipo(e.target.value as any)}>
          <option value="grupos">Grupos</option>
          <option value="usuarios">Usuários</option>
        </select>
        <input type="text" placeholder="Empresa" value={empresa} onChange={e => setEmpresa(e.target.value)} />
        <input type="text" placeholder="Filial" value={filial} onChange={e => setFilial(e.target.value)} />
        <BotaoPadrao onClick={handleConsulta} label="Consultar" />
        {dados.length > 0 && (
          <BotaoPadrao label="Exportar Excel" onClick={exportarExcel} tipo='azul' />
        )}
      </div>

      <table className="table table-bordered table-striped">
        <thead>
          {tipo === 'grupos' ? (
            <tr> 
              <th>Filial</th>
              <th>Código</th>
              <th>Descrição</th>
              <th>Status</th>
              <th>Editar</th>
            </tr>
          ) : (
            <tr>
              <th>Empresa</th>
              <th>Filial</th>
              <th>Usuário</th>
              <th>Nome</th>
              <th>Email</th>
              <th>Grupos</th>
              <th>Editar</th>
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

      <Modal show={showModal} onHide={() => setShowModal(false)} size="lg">
        <Modal.Header closeButton>
          <Modal.Title>Editar Grupos de {usuarioSelecionado?.username}</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div className="d-flex gap-4">
            <div style={{ flex: 1 }}>
              <strong>Disponíveis</strong>
              <ul className="list-group mt-2" style={{ maxHeight: '300px', overflowY: 'auto' }}>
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
              <ul className="list-group mt-2" style={{ maxHeight: '300px', overflowY: 'auto' }}>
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
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowModal(false)}>Cancelar</Button>
          <Button variant="primary" onClick={salvarGrupos}>Salvar</Button>
        </Modal.Footer>
      </Modal>
    </div>
  );
}
