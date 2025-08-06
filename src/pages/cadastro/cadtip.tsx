'use client';
import { useRouter } from 'next/navigation';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from '@/services/auth';
import { JSX } from 'react/jsx-runtime';

interface TipoEnderecoForm {
  empresa: string;
  filial: string;
  codigo: string;
  descricao: string;
  ativo: boolean;
}

export default function CadastroTipo(): JSX.Element {
  const { tema } = useTheme();
  //const isEscuro = tema === 'escuro';
  const router = useRouter();
  const [limites, setLimiteAtingido] = useState<{ [key: string]: boolean }>({});

  const [form, setForm] = useState<TipoEnderecoForm>({
    empresa: '',
    filial: '',
    codigo: '',
    descricao: '',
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

    setLimiteAtingido(prev => ({
      ...prev,
      [name]: length !== -1 && value.length >= length,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    console.log('Dados do Tipo de Endereço:', form);

    try {
      const token = localStorage.getItem('accessToken');

      const response = await fetch('http://159.65.242.223:8003/api/v1/tipo/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Cadastro do tipo de endereço efetuado com sucesso!');
        console.log('Resposta da API:', data);
      } else {
        alert(`❌ Erro ao cadastrar o tipo de endereço: ${data.message || 'Verifique os dados.'}`);
        console.log('Resposta da API:', data);
      }
    } catch (error) {
      console.error('Erro na requisição:', error);
      alert('❌ Erro ao cadastrar tipo. Tente novamente.');
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="flex flex-col gap-4 w-full max-w-2xl p-4 mx-auto"
    >
      <h1 className="text-xl font-bold mb-4">Cadastro do Tipo Endereço</h1>

      {[
        { label: 'Empresa', name: 'empresa', type: 'number' },
        { label: 'Filial', name: 'filial', type: 'text' },
        { label: 'Código', name: 'codigo', type: 'text' },
        { label: 'Descrição', name: 'descricao', type: 'text' }
      ].map(({ label, name, type }) => (
        <div key={name}>
          <label htmlFor={name} className="block text-sm mb-1">
            {label}
          </label>
          <input
            type={type}
            id={name}
            name={name}
            value={form[name as keyof TipoEnderecoForm] as string}
            onChange={handleChange}
            required
            className={`w-full p-2 rounded-md border outline-none $`}
          />
        </div>
      ))}

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          name="ativo"
          checked={form.ativo}
          onChange={handleChange}
        />
        Ativo
      </label>

      <button
        type="submit"
        className="bg-blue-800 text-white py-3 rounded-md font-bold mt-4 hover:bg-blue-700 transition-colors"
      >
        Efetivar Bloqueio
      </button>
    </form>
  );
}
