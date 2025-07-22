'use client';
import { useState, useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import { refreshTokenIfNeeded } from "@/utils/auth";

import InputForm from '@/components/InputForm';
import BotaoPadrao from '@/components/BotaoPadrao';

export default function CadastroProduto() {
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
    codigo: '',
    empresa: '',
    filial: '',
    descricao: '',
    unidade_medida: '',
    peso_bruto: '',
    peso_liquido: '',
    altura: '',
    largura: '',
    comprimento: '',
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
    console.log('Dados do produto:', form);
  try {
      const token = localStorage.getItem('accessToken');

      const response = await fetch('http://159.65.242.223:8003/api/v1/produto/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Produto cadastrada com sucesso!');
        console.log('Resposta da API:', data);
      } else {
        alert(`❌ Erro ao cadastrar Produto: ${data.message || 'Verifique os dados.'}`);
        console.log('Resposta da API:', data);
      }
    } catch (error) {
      console.error('Erro na requisição:', error);
      alert('❌ Erro ao cadastrar Produto. Tente novamente.' );
     
    }
  };


  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', textAlign: 'center' }}> Cadastro de Produto</h2>
 
      {/* Primeiro Nome e Sobrenome lado a lado */}
      <div style={{ display: 'flex', gap: '1rem' }}>
        <InputForm label="Código" name="codigo" value={form.codigo} onChange={handleChange} isEscuro={isEscuro}/>
        <InputForm label="Empresa" name="empresa" value={form.empresa} onChange={handleChange} isEscuro={isEscuro} />
        <InputForm label="Filial" name="filial" value={form.filial} onChange={handleChange} isEscuro={isEscuro} />
        <InputForm label="Descrição" name="descricao" value={form.descricao} onChange={handleChange} isEscuro={isEscuro} />
      </div>
 
      <div style={{ display: 'flex', gap: '1rem' }}>
        <InputForm label="Unidade de Medida" name="unidade_medida" value={form.razao_social} onChange={handleChange} isEscuro={isEscuro} />
        <InputForm label="Peso Bruto (kg)" name="peso_bruto" value={form.peso_bruto} onChange={handleChange} isEscuro={isEscuro} />
        <InputForm label="Peso Líquido (kg)" name="peso_liquido" value={form.peso_liquido} onChange={handleChange} isEscuro={isEscuro} />
      </div>
    
      <div style={{ display: 'flex', gap: '1rem' }}>
        <InputForm label="Altura (cm)" name="altura" value={form.altura} onChange={handleChange} isEscuro={isEscuro} />
        <InputForm label="Largura (cm)" name="largura" value={form.largura} onChange={handleChange} isEscuro={isEscuro} />
        <InputForm label="Comprimento (cm)" name="comprimento" value={form.comprimento} onChange={handleChange} isEscuro={isEscuro} />
      </div>
 
      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '1rem', marginTop: '2rem' }}>
        <BotaoPadrao label="Cancelar" onClick={() => router.back()} tipo="secundario" />
        <BotaoPadrao label="Salvar" type="submit" />
      </div>
    </form>
  );
}
