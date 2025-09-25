'use client';

import React, { useEffect, useState } from 'react';
import ModalSelecaoGrupos from '../../components/Teste/ModalSelecaoGrupos';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import { useRouter } from 'next/router';
import { refreshTokenIfNeeded } from '@/services/auth';

interface Grupo {
  id: number;
  codigo: string;
  descricao: string;
}

export default function CadastroUsuario() {
  const router = useRouter();

  const [limites, setLimites] = useState<{ [key: string]: boolean }>({});
  const [selecionados, setSelecionados] = useState<number[]>([]);
  const [grupos, setGrupos] = useState<Grupo[]>([]);
  const [loadingGrupos, setLoadingGrupos] = useState(true);

  const [form, setForm] = useState({
    nameuser: '',
  });

    useEffect(() => {
    const fetchGrupos = async () => {
        try {
        const token = await refreshTokenIfNeeded();
        if (!token) {
            alert("Sessão expirada. Faça login novamente.");
            router.push('/');
            return;
        }

        const response = await fetch('http://159.65.242.223:8003/api/v1/perfil-group/?empresa=01&filial=A001', {
            method: 'GET',
            headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${token}`,
            },
        });

        if (!response.ok) {
            throw new Error(`Erro ao buscar grupos: ${response.status}`);
        }

        const data = await response.json();

        if (!data || !Array.isArray(data.results)) {
            console.error('Formato de resposta inválido:', data);
            setGrupos([]);
            return;
        }

        const gruposAtivos = data.results.filter((g: any) => g.ativo);
        const gruposFormatados = gruposAtivos.map((g: any) => ({
            id: g.id,
            codigo: g.codigo,
            descricao: g.descricao,
        }));

        setGrupos(gruposFormatados);
        } catch (error) {
        console.error('Erro ao buscar grupos:', error);
        setGrupos([]);
        } finally {
        setLoadingGrupos(false);
        }
    };

    fetchGrupos();
    }, [router]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, maxLength } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));

    if (maxLength && value.length >= maxLength) {
      setLimites((prev) => ({ ...prev, [name]: true }));
    } else {
      setLimites((prev) => ({ ...prev, [name]: false }));
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log('Formulário:', form);
    console.log('Grupos selecionados:', selecionados);

  };

  return (
    <form
      onSubmit={handleSubmit}
      style={{
        display: 'flex',
        flexDirection: 'column',
        gap: '1rem',
        maxWidth: 600,
        margin: '20px auto',
        padding: 16,
        //background: '#e4f3f5',
        border: '2px solid black', // Define a cor da borda
        borderColor: 'black',
        borderRadius: 8,
      }}
    >
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', textAlign: 'center' }}>
        Edição do Usuário
      </h2>

      <InputForm
        label="Nome de Usuário"
        name="nameuser"
        value={form.nameuser}
        onChange={handleChange}
        maxLength={128}
        flex={undefined}
        onSearch={undefined}
      />
      {limites['nameuser'] && (
        <p style={{ color: 'red', fontSize: 12 }}>Limite de 128 caracteres atingido!</p>
      )}

      <div style={{ marginTop: 16 }}>
        {loadingGrupos ? (
          <p>Carregando grupos...</p>
        ) : (
          <ModalSelecaoGrupos
            grupos={grupos}
            selecionados={selecionados}
            show={true} 
            onClose={() => {}} 
            onSave={(sel) => setSelecionados(sel)}
          />
        )}
      </div>

      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
        <BotaoPadrao
          label="Cancelar"
          onClick={() => setForm({ nameuser: '' })}
          tipo="vermelho"
        />
        <BotaoPadrao
          label="Salvar"
          type="submit"
          onClick={undefined}
          tipo="verde"
        />
      </div>
    </form>
  );
}
