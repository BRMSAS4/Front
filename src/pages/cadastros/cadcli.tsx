'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from '@/services/auth';
import { apiGet } from '@/services/api/apiGet';
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from '@/contexts/UserContext';

import SelectModal from '@/components/GetApi/ModalGet';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import CheckboxForm from '@/components/Form/CheckboxForm';
import LimiteAviso from '@/components/LimiteAlert/LimiteAlert';
import FormCad from '@/components/Form/FormCad';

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

interface ClienteForm {
  codigo: string;
  loja: string;
  tipo: string;
  razao_social: string;
  nome_fantasia: string;
  cnpj: string;
  inscricao_estadual: string;
  endereco: string;
  numero: string;
  complemento: string;
  cep: string;
  bairro: string;
  municipio: string;
  estado: string;
  observacao: string;
  email: string;
  telefone: string;
  ativo: boolean;
  empresa: string;
  filial: string;
  [key: string]: string | boolean; 
}

export default function CadastroCliente() {
  const handleCancelar = () => {
    setForm({
      codigo: '',
      loja: '',
      tipo: '',
      razao_social: '',
      nome_fantasia: '',
      cnpj: '',
      inscricao_estadual: '',
      endereco: '',
      numero: '',
      complemento: '',
      cep: '',
      bairro: '',
      municipio: '',
      estado: '',
      observacao: '',
      email: '',
      telefone: '',
      ativo: true,
      empresa: '',
      filial: '',
    });
    setLimiteAtingido({});
  };
  const { tema } = useTheme();
  const router = useRouter();
  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [empresas, setEmpresas] = useState<Empresa[]>([]);
  const [filiais, setFiliais] = useState<Filial[]>([]);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const [form, setForm] = useState<ClienteForm>({
    codigo: '',
    loja: '',
    tipo: '',
    razao_social: '',
    nome_fantasia: '',
    cnpj: '',
    inscricao_estadual: '',
    endereco: '',
    numero: '',
    complemento: '',
    cep: '',
    bairro: '',
    municipio: '',
    estado: '',
    observacao: '',
    email: '',
    telefone: '',
    ativo: true,
    empresa: '',
    filial: '',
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

  function formatarCNPJ(cnpj: string): string {
    const somenteNumeros = cnpj.replace(/\D/g, '').slice(0, 14);
    return somenteNumeros
      .replace(/^(\d{2})(\d)/, '$1.$2')
      .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
      .replace(/\.(\d{3})(\d)/, '.$1/$2')
      .replace(/(\d{4})(\d)/, '$1-$2');
  }
  
  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    }));
  }, [empresaSelecionada, filialSelecionada]);

  
const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
  const { name, value, maxLength } = e.target;

  let novoValor = value;

  if (name === 'cnpj') {
    novoValor = formatarCNPJ(value);
  }

  const ultrapassouLimite =
    typeof novoValor === 'string' &&
    maxLength !== -1 &&
    novoValor.length > maxLength;

  if (!ultrapassouLimite) {
    setForm(prev => ({
      ...prev,
      [name]: novoValor,
    }));
  }

  setLimiteAtingido(prev => ({
    ...prev,
    [name]: ultrapassouLimite,
  }));
};


  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validação obrigatória para todos os campos
    if (
      !form.empresa ||
      !form.filial ||
      !form.codigo ||
      !form.loja ||
      !form.razao_social ||
      !form.cnpj
    ) {
      alert('Todos os campos obrigatórios devem ser preenchidos!');
      return;
    }

    const dadosParaEnvio = {
      ...form,
      cnpj: form.cnpj.replace(/\D/g, ''),
    };

    const resultado = await apiClient.post('/cliente/', dadosParaEnvio);

    if (resultado.success) {
      alert('✅ Cliente cadastrada com sucesso!');
      console.log('Resposta da API:', resultado.data);
    } else {
      alert(`❌ Erro ao cadastrar Cliente: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
    }
  };


  const fields = [
    { name: 'empresa', label: <span>Empresa<span style={{ color: 'red' }}>*</span></span>, value: form.empresa, onChange: handleChange, type: 'text', autoComplete: 'off', maxLength: 2, onSearch: () => setShowModalEmpresa(true) },
    { name: 'filial', label: <span>Filial<span style={{ color: 'red' }}>*</span></span>, value: form.filial, onChange: handleChange, type: 'text', autoComplete: 'off', maxLength: 4, onSearch: () => {
      if (!form.empresa) {
        alert('Selecione primeiro uma empresa!');
        return;
      }
      setShowModalFilial(true);
    } },
    { name: 'codigo', label: <span>Código<span style={{ color: 'red' }}>*</span></span>, value: form.codigo, onChange: handleChange, type: 'text', autoComplete: 'off' },
    { name: 'loja', label: <span>Loja<span style={{ color: 'red' }}>*</span></span>, value: form.loja, onChange: handleChange, type: 'text', autoComplete: 'off' },
    { name: 'tipo', label: <span>Tipo<span style={{ color: 'red' }}>*</span></span>, value: form.tipo, onChange: handleChange, type: 'text', autoComplete: 'off' },
    { name: 'razao_social', label: <span>Razão Social<span style={{ color: 'red' }}>*</span></span>, value: form.razao_social, onChange: handleChange, type: 'text', autoComplete: 'off' },
    { name: 'nome_fantasia', label: <span>Nome Fantasia<span style={{ color: 'red' }}>*</span></span>, value: form.nome_fantasia, onChange: handleChange, type: 'text', autoComplete: 'off' },
    { name: 'cnpj', label: <span>CNPJ<span style={{ color: 'red' }}>*</span></span>, value: form.cnpj, onChange: handleChange, type: 'text', autoComplete: 'off' },
    { name: 'inscricao_estadual', label: <span>Inscrição Estadual<span style={{ color: 'red' }}>*</span></span>, value: form.inscricao_estadual, onChange: handleChange, type: 'text', autoComplete: 'off' },
    { name: 'endereco', label: <span>Endereço<span style={{ color: 'red' }}>*</span></span>, value: form.endereco, onChange: handleChange, type: 'text', autoComplete: 'off' },
    { name: 'numero', label: <span>Número<span style={{ color: 'red' }}>*</span></span>, value: form.numero, onChange: handleChange, type: 'text', autoComplete: 'off' },
    { name: 'complemento', label: <span>Complemento<span style={{ color: 'red' }}>*</span></span>, value: form.complemento, onChange: handleChange, type: 'text', autoComplete: 'off' },
    { name: 'cep', label: <span>CEP<span style={{ color: 'red' }}>*</span></span>, value: form.cep, onChange: handleChange, type: 'text', autoComplete: 'off' },
    { name: 'bairro', label: <span>Bairro<span style={{ color: 'red' }}>*</span></span>, value: form.bairro, onChange: handleChange, type: 'text', autoComplete: 'off' },
    { name: 'municipio', label: <span>Município<span style={{ color: 'red' }}>*</span></span>, value: form.municipio, onChange: handleChange, type: 'text', autoComplete: 'off' },
    { name: 'estado', label: <span>Estado<span style={{ color: 'red' }}>*</span></span>, value: form.estado, onChange: handleChange, type: 'text', autoComplete: 'off' },
    { name: 'email', label: <span>Email<span style={{ color: 'red' }}>*</span></span>, value: form.email, onChange: handleChange, type: 'text', autoComplete: 'off' },
    { name: 'telefone', label: <span>Telefone<span style={{ color: 'red' }}>*</span></span>, value: form.telefone, onChange: handleChange, type: 'text', autoComplete: 'off' },
    { name: 'observacao', label: <span>Observações<span style={{ color: 'red' }}>*</span></span>, value: form.observacao, onChange: handleChange, type: 'text', autoComplete: 'off' },
    { name: 'ativo', label: <span>Ativo<span style={{ color: 'red' }}>*</span></span>, value: form.ativo, onChange: handleChange, type: 'checkbox' },
  ];

  return (
    <FormCad
      fields={fields}
      onSubmit={handleSubmit}
      titulo="Cadastro de Cliente"
      caminho="Cadastros > cliente"
    >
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
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
        <BotaoPadrao label="Salvar" type="submit" onClick={undefined} tipo="verde" />
        <BotaoPadrao label="Cancelar" type="button" onClick={handleCancelar} tipo="vermelho" />
      </div>
    </FormCad>
  );
}
