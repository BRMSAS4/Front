'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from "@/utils/auth";

import InputForm from '@/components/InputForm';
import CheckboxForm from '@/components/CheckboxForm';
import BotaoPadrao from '@/components/BotaoPadrao';


export default function CadastroEndereco() {
  const { tema } = useTheme();
  const isEscuro = tema === 'escuro';
  const router = useRouter();

  // ✅ Verifica o token na primeira renderização
  useEffect(() => {
      const validarToken = async () => {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        alert("Sessão expirada. Faça login novamente.");
        router.push('/'); // redireciona para o login
      }
    };

    validarToken();
  }, [router]);//teste token 

  const [form, setForm] = useState({
    empresa: '',
    filial: '',
    armazem: '',
    tipo_endereco: '',
    tipo_bloqueio: '',
    codigo: '',
    capacidade_max: '',
    capacidade_min: '',
    ativo: true
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm({
      ...form,
      [name]: type === 'checkbox' ? checked : value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    console.log('Dados do endereço:', form);
  try {
      const token = localStorage.getItem('accessToken');

      const response = await fetch('http://159.65.242.223:8003/api/v1/endereco/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Endereço cadastrada com sucesso!');
        console.log('Resposta da API:', data);
      } else {
        alert(`❌ Erro ao cadastrar Endereço: ${data.message || 'Verifique os dados.'}`);
        console.log('Resposta da API:', data);
      }
    } catch (error) {
      console.error('Erro na requisição:', error);
      alert('❌ Erro ao cadastrar Filial. Tente novamente.' );
     
    }
  };


  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', width: '100%' }}>
      <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem', textAlign: 'center' }}>
        🏢 Cadastro de Endereço
      </h1>

    <div style={{ display: 'flex', gap: '1rem' }}>  
      <InputForm label="Empresa" name="empresa" value={form.empresa} onChange={handleChange} isEscuro={isEscuro} />
      <InputForm label="filial" name="filial" value={form.filial} onChange={handleChange} isEscuro={isEscuro} />
    </div>

    <div style={{ display: 'flex', gap: '1rem' }}>  
      <InputForm label="Armazém" name="armazem" value={form.armazem} onChange={handleChange} isEscuro={isEscuro} />
      <InputForm label="Tipo de Endereço" name="tipo_endereco" value={form.tipo_endereco} onChange={handleChange} isEscuro={isEscuro} />
      <InputForm label="Tipo de Bloqueio" name="tipo_bloqueio" value={form.tipo_bloqueio} onChange={handleChange} isEscuro={isEscuro} />
      <InputForm label="Código" name="codigo" value={form.codigo} onChange={handleChange} isEscuro={isEscuro} />
      <InputForm label="Capacidade Máxima" name="capacidade_max" value={form.capacidade_max} onChange={handleChange} isEscuro={isEscuro} />
      <InputForm label="Capacidade Mínima" name="capacidade_min" value={form.capacidade_min} onChange={handleChange} isEscuro={isEscuro} />
    </div>



      <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '1rem' }}>
        <BotaoPadrao label="Cadastrar Endereço" type="submit" />
      </div>
    </form>
  );
}
