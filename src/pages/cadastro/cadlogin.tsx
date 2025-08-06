'use client';

import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { refreshTokenIfNeeded } from '@/services/auth';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export default function RegisterForm() {
  const [email, setEmail] = useState<string>('');
  const [password, setPassword] = useState<string>('');
  const router = useRouter();

  // ✅ Verifica o token na primeira renderização
  useEffect(() => {
    const validarToken = async () => {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        alert('Sessão expirada. Faça login novamente.');
        router.push('/'); // redireciona para o login
      }
    };

    validarToken();
  }, [router]);

  const handleRegister = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const response = await fetch('http://159.65.242.223:8003/api/v1/accounts/login/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ email, password }),
      });

      const data = await response.json();
      console.log(data);

      if (response.ok) {
        alert('✅ Cadastro realizado com sucesso! ' + (data.message || ''));
        // Redirecionamento pode ser ativado se necessário
        // router.push('/login');
      } else {
        alert('❌ Erro no cadastro: ' + (data.message || 'Verifique os dados.'));
      }
    } catch (err: any) {
      alert('❌ Erro na requisição: ' + err.message);
    }
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        backgroundColor: 'black',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <div
        style={{
          backgroundColor: '#030303',
          color: 'white',
          padding: '2rem',
          borderRadius: '1rem',
          boxShadow: '0 0 10px rgb(252, 252, 252)',
          width: '100%',
          maxWidth: '400px',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '1rem',
            marginBottom: '1.5rem',
          }}
        >
          <img
            src="/logo.jpeg"
            alt="Logo da BR Motorsport"
            style={{ width: '80px', height: 'auto' }}
          />
          <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', margin: 0 }}>Criar Conta</h1>
        </div>

        <form
          onSubmit={handleRegister}
          style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}
        >
          <div>
            <label
              htmlFor="email"
              style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}
            >
              E-mail
            </label>
            <input
              type="email"
              id="email"
              value={email}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setEmail(e.target.value)}
              style={{
                width: '100%',
                padding: '0.5rem 1rem',
                borderRadius: '0.5rem',
                backgroundColor: '#27272a',
                border: '1px solid #3f3f46',
                outline: 'none',
                color: 'white',
              }}
              placeholder="Digite seu e-mail"
              required
            />
          </div>

          <div>
            <label
              htmlFor="password"
              style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem' }}
            >
              Senha
            </label>
            <input
              type="password"
              id="password"
              value={password}
              onChange={(e: ChangeEvent<HTMLInputElement>) => setPassword(e.target.value)}
              style={{
                width: '100%',
                padding: '0.5rem 1rem',
                borderRadius: '0.5rem',
                backgroundColor: '#27272a',
                border: '1px solid #3f3f46',
                outline: 'none',
                color: 'white',
              }}
              placeholder="Crie uma senha"
              required
            />
          </div>

          <button
            type="submit"
            style={{
              width: '100%',
              backgroundColor: '#3b82f6',
              color: 'white',
              padding: '0.5rem',
              borderRadius: '0.5rem',
              fontWeight: '600',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            ✍️ Cadastrar
          </button>
        </form>

        <div
          style={{
            marginTop: '1rem',
            textAlign: 'center',
            fontSize: '0.875rem',
            color: '#a1a1aa',
          }}
        >
          <p>
            Já tem uma conta?{' '}
            <Link href="/" style={{ textDecoration: 'underline' }}>
              Fazer login
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}
