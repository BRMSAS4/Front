'use client';
import { useState, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import { apiClient } from '@/services/api/apiClient';
import { Button, Modal } from 'react-bootstrap';
import { refreshTokenIfNeeded } from '@/services/auth';
import FormCad from '@/components/Form/FormCad';
import InputLimitado from '@/components/InputLimitado/InputLimitado';
import { formatarCNPJ, limparCNPJ } from '@/utils/cnpj';

interface UsuarioForm {
  empresa: string;
  filial: string;
  nameuser: string;
  email: string;
  cnpj: string;
  first_name: string;
  last_name: string;
  password: string;
}

interface Grupo {
  id: number;
  codigo: string;
  descricao: string;
}

export default function CadastroUsuario() {
  const [form, setForm] = useState<UsuarioForm>({
    empresa: '',
    filial: '',
    nameuser: '',
    email: '',
    cnpj: '',
    first_name: '',
    last_name: '',
    password: '',
  });
  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});
  const [showGrupos, setShowGrupos] = useState(false);
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [selecionados, setSelecionados] = useState<number[]>([]);
  const [usuarioSalvo, setUsuarioSalvo] = useState(false);
  const [mensagem, setMensagem] = useState<string>('');
  const [tipoMsg, setTipoMsg] = useState<'sucesso' | 'erro'>();

  const router = useRouter();

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, maxLength } = e.target;
    const novoValor = name === 'cnpj' ? formatarCNPJ(value) : value;
    setForm(prev => ({ ...prev, [name]: novoValor }));
    setLimiteAtingido(prev => ({ ...prev, [name]: maxLength !== -1 && value.length >= maxLength }));
    // Limpa mensagem ao digitar senha
    if (name === 'password') {
      setMensagem('');
      setTipoMsg(undefined);
    }
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const dadosParaEnvio = { ...form, cnpj: limparCNPJ(form.cnpj) };
    const resultado = await apiClient.post('/accounts/', dadosParaEnvio);
    console.log(dadosParaEnvio);
    if (resultado.success) {
      setMensagem('✅ Usuário cadastrado com sucesso!');
      setTipoMsg('sucesso');
      setUsuarioSalvo(true);
    } else {
      // Verifica se erro é de senha
      if (resultado.error && resultado.error.toLowerCase().includes('senha')) {
        setMensagem('A senha deve ter pelo menos 8 caracteres e conter pelo menos uma letra, um número e um caractere especial.');
        setTipoMsg('erro');
      } else {
        setMensagem(`❌ Erro ao cadastrar usuário: ${resultado.error}`);
        setTipoMsg('erro');
      }
      console.error('Detalhe do erro:', resultado.detail);
    }
  };

  const toggleSelecionado = (id: number) => {
    setSelecionados(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  };

  const buscarGrupos = async () => {
    try {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        alert("Sessão expirada. Faça login novamente.");
        router.push('/');
        return;
      }
      const url = `http://159.65.242.223:8003/api/v1/perfil-group/?empresa=${form.empresa}&filial=${form.filial}`;
      const response = await fetch(url, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });
      if (!response.ok) throw new Error(`Erro ao buscar grupos: ${response.status}`);
      const data = await response.json();
      setGrupos(Array.isArray(data.results) ? data.results : []);
      setShowGrupos(true);
    } catch (err: any) {
      console.error("Erro ao buscar grupos:", err);
      setGrupos([]);
      alert("Não foi possível carregar os grupos.");
    }
  };

  const fields = [
    { name: 'nameuser', label: 'Nome de Usuário', value: form.nameuser, onChange: handleChange, type: 'text', autoComplete: 'new-username' },
    { name: 'first_name', label: 'Primeiro Nome', value: form.first_name, onChange: handleChange, type: 'text' },
    { name: 'last_name', label: 'Sobrenome', value: form.last_name, onChange: handleChange, type: 'text' },
    { name: 'email', label: 'E-mail', value: form.email, onChange: handleChange, type: 'email' },
    // Campo CNPJ usando InputLimitado
    { name: 'cnpj', label: 'CNPJ', value: form.cnpj, onChange: handleChange, type: 'custom', render: () => (
      <InputLimitado
        label="CNPJ"
        name="cnpj"
        value={form.cnpj}
        onChange={handleChange}
        maxDigits={14}
        placeholder="Digite o CNPJ"
      />
    ) },
    { name: 'password', label: 'Senha', value: form.password, onChange: handleChange, type: 'password', autoComplete: 'new-password' },
    { name: 'filial', label: 'Filial', value: form.filial, onChange: handleChange, type: 'text' },
    { name: 'empresa', label: 'Empresa', value: form.empresa, onChange: handleChange, type: 'text' },
  ];

  return (
    <>
  <FormCad
    fields={fields}
    onSubmit={handleSubmit}
    autoComplete="off"
    caminho="cadastro > cadastro usuario"
    mensagem={mensagem}
    tipoMsg={tipoMsg}
  >
        <button
          type="button"
          onClick={() => {
            setForm({
              empresa: '',
              filial: '',
              nameuser: '',
              email: '',
              cnpj: '',
              first_name: '',
              last_name: '',
              password: '',
            });
            setLimiteAtingido({});
          }}
        >Cancelar</button>
        <button type="submit">Salvar</button>
      </FormCad>
      {usuarioSalvo && (
        <button
          type="button"
          onClick={() => setShowGrupos(true)}
          style={{
            backgroundColor: '#3cd3ea',
            color: '#000000',
            padding: '0.75rem',
            borderRadius: '0.5rem',
            border: 'none',
            fontWeight: 'bold',
            cursor: 'pointer',
          }}
        >
          Acessos
        </button>
      )}
      <Modal show={showGrupos} onHide={() => setShowGrupos(false)} size="lg" centered>
        <Modal.Header closeButton>
          <Modal.Title>Selecionar Grupos</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
            <input
              className="form-control"
              placeholder="Empresa"
              name="empresa"
              value={form.empresa}
              onChange={handleChange}
              maxLength={4}
            />
            <input
              className="form-control"
              placeholder="Filial"
              name="filial"
              value={form.filial}
              onChange={handleChange}
              maxLength={4}
            />
            <Button onClick={buscarGrupos} >Buscar Grupos</Button>
          </div>
          {grupos.length === 0 ? (
            <p>Nenhum grupo encontrado.</p>
          ) : (
            grupos.map(grupo => (
              <div key={grupo.id} className="form-check mb-2">
                <input
                  type="checkbox"
                  className="form-check-input"
                  id={`grupo-${grupo.id}`}
                  checked={selecionados.includes(grupo.id)}
                  onChange={() => toggleSelecionado(grupo.id)}
                />
                <label htmlFor={`grupo-${grupo.id}`} className="form-check-label">
                  <strong>{grupo.codigo}</strong> – {grupo.descricao}
                </label>
              </div>
            ))
          )}
        </Modal.Body>
        <Modal.Footer>
          <Button variant="secondary" onClick={() => setShowGrupos(false)}>Cancelar</Button>
          <Button variant="success" onClick={() => { console.log("Selecionados:", selecionados); setShowGrupos(false); }}>Confirmar</Button>
        </Modal.Footer>
      </Modal>
    </>
  );
}