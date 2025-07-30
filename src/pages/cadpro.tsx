'use client';
import { useState, useEffect, ChangeEvent, FormEvent, JSX } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/navigation';
import { refreshTokenIfNeeded } from "@/utils/auth";

import InputForm from '@/components/InputForm';
import BotaoPadrao from '@/components/BotaoPadrao';

interface ProdutoForm {
  codigo: string;
  empresa: string;
  filial: string;
  descricao: string;
  unidade_medida: string;
  peso_bruto: string;
  peso_liquido: string;
  altura: string;
  largura: string;
  comprimento: string;
  ativo: boolean;
}

export default function CadastroProduto(): JSX.Element {
  const { tema } = useTheme();
  const isEscuro = tema === 'escuro';
  const router = useRouter();

  const [form, setForm] = useState<ProdutoForm>({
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
    ativo: true,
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

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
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
        alert('✅ Produto cadastrado com sucesso!');
        console.log('Resposta da API:', data);
      } else {
        alert(`❌ Erro ao cadastrar Produto: ${data.message || 'Verifique os dados.'}`);
        console.log('Resposta da API:', data);
      }
    } catch (error) {
      console.error('Erro na requisição:', error);
      alert('❌ Erro ao cadastrar Produto. Tente novamente.');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 p-4 max-w-6xl mx-auto"
    >
      <h2 className="text-xl font-bold text-center">Cadastro de Produto</h2>

      <div className="flex gap-4 flex-wrap">
        <InputForm label="Código" name="codigo" value={form.codigo} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
        <InputForm label="Empresa" name="empresa" value={form.empresa} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
        <InputForm label="Filial" name="filial" value={form.filial} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
        <InputForm label="Descrição" name="descricao" value={form.descricao} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
      </div>

      <div className="flex gap-4 flex-wrap">
        <InputForm label="Unidade de Medida" name="unidade_medida" value={form.unidade_medida} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
        <InputForm label="Peso Bruto (kg)" name="peso_bruto" value={form.peso_bruto} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
        <InputForm label="Peso Líquido (kg)" name="peso_liquido" value={form.peso_liquido} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
      </div>

      <div className="flex gap-4 flex-wrap">
        <InputForm label="Altura (cm)" name="altura" value={form.altura} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
        <InputForm label="Largura (cm)" name="largura" value={form.largura} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
        <InputForm label="Comprimento (cm)" name="comprimento" value={form.comprimento} onChange={handleChange} isEscuro={isEscuro} flex={undefined} maxLength={undefined} />
      </div>

      <div className="flex justify-end gap-4 mt-8">
        <BotaoPadrao label="Cancelar" onClick={() => router.back()} tipo="secundario" />
        <BotaoPadrao label="Salvar" type="submit" onClick={undefined} />
      </div>
    </form>
  );
}
