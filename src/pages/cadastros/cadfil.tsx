'use client';
import { useState, useEffect, ChangeEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { apiClient } from '@/services/api/apiClient';
import { useRouter } from 'next/navigation';
import { refreshTokenIfNeeded } from '@/services/auth';

import FormCad from '@/components/Form/FormCad';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import { formatarCNPJ, limparCNPJ } from '@/utils/cnpj';

export default function CadastroFilial() {
  const { tema } = useTheme();
  //const isEscuro = tema === 'escuro';
  const router = useRouter();
  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});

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

  // Funções globais agora são usadas

  const [form, setForm] = useState({
    empresa: '',
    codigo: '',
    razao_social: '',
    nome_fantasia: '',
    cnpj: '',
    cep: '',
    estado: '',
    cidade: '',
    bairro: '',
    endereco: '',
    numero: '',
    complemento: '',
    ativo: true,
    is_active: true,
  });

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked, maxLength } = e.target;

    let novoValor = value;

    if (name === 'cnpj') {
      novoValor = formatarCNPJ(value);
    }

    setForm(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : novoValor,
    }));

    if (type !== 'checkbox') {
      setLimiteAtingido(prev => ({
        ...prev,
        [name]: maxLength !== -1 && value.length >= maxLength,
      }));
    }
  };

  const handleSubmit = async (e: { preventDefault: () => void }) => {
    e.preventDefault();

    const dadosParaEnvio = {
      ...form,
      cnpj: limparCNPJ(form.cnpj), // Envia sem máscara
    };

    const resultado = await apiClient.post('/filial/', dadosParaEnvio);

    if (resultado.success) {
      alert('✅ Filial cadastrada com sucesso!');
      console.log('Resposta da API:', resultado.data);
    } else {
      alert(`❌ Erro ao cadastrar Filial: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
    }
  };

  const fields = [
    { name: 'codigo', label: 'Código', value: form.codigo, onChange: handleChange, type: 'text' },
    { name: 'cnpj', label: 'CNPJ', value: form.cnpj, onChange: handleChange, type: 'text' },
    { name: 'empresa', label: 'Empresa', value: form.empresa, onChange: handleChange, type: 'text' },
    { name: 'razao_social', label: 'Razão Social', value: form.razao_social, onChange: handleChange, type: 'text' },
    { name: 'nome_fantasia', label: 'Nome Fantasia', value: form.nome_fantasia, onChange: handleChange, type: 'text' },
    { name: 'cep', label: 'CEP', value: form.cep, onChange: handleChange, type: 'text' },
    { name: 'estado', label: 'Estado', value: form.estado, onChange: handleChange, type: 'text' },
    { name: 'cidade', label: 'Cidade', value: form.cidade, onChange: handleChange, type: 'text' },
    { name: 'bairro', label: 'Bairro', value: form.bairro, onChange: handleChange, type: 'text' },
    { name: 'endereco', label: 'Endereço', value: form.endereco, onChange: handleChange, type: 'text' },
    { name: 'numero', label: 'Número', value: form.numero, onChange: handleChange, type: 'text' },
    { name: 'complemento', label: 'Complemento', value: form.complemento, onChange: handleChange, type: 'text' },
  ];

  // Adicione as variáveis mensagem e tipoMsg
  const [mensagem, setMensagem] = useState<string>('');
  const [tipoMsg, setTipoMsg] = useState<string>('');

  return (
      <FormCad fields={fields} onSubmit={handleSubmit} caminho="cadastro > cadastro filial">
        <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '2rem' }}>
          <BotaoPadrao label="Salvar" type="submit" onClick={undefined} tipo="verde" />
          <BotaoPadrao label="Cancelar" type="button" onClick={() => {
            setForm({
              empresa: '',
              codigo: '',
              razao_social: '',
              nome_fantasia: '',
              cnpj: '',
              cep: '',
              estado: '',
              cidade: '',
              bairro: '',
              endereco: '',
              numero: '',
              complemento: '',
              ativo: true,
              is_active: true,
            });
            setLimiteAtingido({});
          }} tipo="vermelho" />
        </div>
      </FormCad>
  );
}