'use client';
//import { useState } from "react";
import React, { useEffect, useState } from 'react';
import { useRouter } from "next/navigation";
import { useTheme } from "@/contexts/ThemeContext";
import { Html, Head, Main, NextScript } from 'next/document';
import { addNotification } from '@/components/Notificacao/notification';

export default function LoginPage() {
  const [email, setEmail] = useState<string>("");
  const [senha, setSenha] = useState<string>("");
  const [lembrar, setLembrar] = useState(false);
  const { tema, alternarTema } = useTheme();
  const router = useRouter();

  
  {/*const isEscuro = tema === "escuro";*/}
    const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const response = await fetch("http://209.97.151.222:8003/api/v1/accounts/login/", {
        method: "POST",//http://209.97.151.222:8003/api/v1/
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email, password: senha }),
      });

      const data = await response.json();
      const accessToken = data.data.token?.access;
      const refreshToken = data.data.token?.refresh;
     

      if (response.ok) {
        localStorage.setItem("accessToken", accessToken);
        localStorage.setItem("refreshToken", refreshToken);
        localStorage.setItem("UserName", data.data.username);
        localStorage.setItem("loginTimestamp", Date.now().toString());

        addNotification('success', 'Login bem-sucedido', data.message || '');
        router.push('/menupage/menupage');
      } else {
        addNotification('danger', 'Erro no login', data.message || 'Verifique os dados.');
      }
    } catch (err: any) {
      addNotification('danger', 'Erro na requisição', err.message);
    }
  };


  return (
    
    <div style={{ position: "relative", minHeight: "100vh", overflow: "hidden" }}>
        
      {/* Fundo com brilho reduzido */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          backgroundImage: "url('/fundo2.jpeg')",
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
          filter: "brightness(60%)",
          zIndex: 0,
        }}
      />

      {/* Conteúdo */}
      <div
        style={{
          position: "relative",
          zIndex: 1,
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: "1rem",
          color: "black",
        }}
      >
        {/* Card Central */}
        <div
          style={{
            display: "flex",
            width: "700px",
            height: "420px",
            justifyContent: "center",
            backgroundColor: "#ffffff",
            borderRadius: "1rem",
            //boxShadow:  "0 0 12px rgb(255, 255, 255)",
            overflow: "hidden",
          }}
        >
          {/* Lado esquerdo - Formulário */}
          <div
            style={{
              width: "50%",
              padding: "2rem",
              display: "flex",
              flexDirection: "column",
              justifyContent: "center",
              background: "linear-gradient(135deg, #f8fafc 0%, #e9ecef 100%)",
              boxShadow: "0 2px 16px #22223b11",
            }}
          >
            <h2 style={{
              fontSize: "2.1rem",
              marginBottom: "1.2rem",
              fontWeight: 700,
              color: "#22223b",
              letterSpacing: 1,
        
            }}>
              Login
            </h2>

            <form
              onSubmit={handleLogin}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "1.2rem",
                width: "100%",
              }}
            >
              <input
                type="email"
                placeholder="Usuário"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  padding: "0.7rem",
                  borderRadius: "0.5rem",
                  border: "1px solid #22223b",
                  backgroundColor: "#f8fafc",
                  color: "#22223b",
                  fontSize: "1.05rem",
                  outline: "none",
                  transition: "border 0.2s",
                }}
                required
              />
              <input
                type="password"
                placeholder="Senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                style={{
                  padding: "0.7rem",
                  borderRadius: "0.5rem",
                  border: "1px solid #22223b",
                  backgroundColor: "#f8fafc",
                  color: "#22223b",
                  fontSize: "1.05rem",
                  outline: "none",
                  transition: "border 0.2s",
                }}
                required
              />
              <div style={{ display: "flex", alignItems: "center", gap: "0.7rem" }}>
                <input
                  type="checkbox"
                  checked={lembrar}
                  onChange={() => setLembrar(!lembrar)}
                  style={{
                    accentColor: "#22223b",
                    width: 18,
                    height: 18,
                  }}
                />
                <label style={{ fontSize: "1rem", color: "#22223b" }}>Lembrar-me</label>
              </div>
              <button
                type="submit"
                style={{
                  background: "linear-gradient(135deg, #000 0%, #1f1f3b 100%)",
                  color: "#fff",
                  padding: "0.7rem",
                  borderRadius: "0.5rem",
                  fontWeight: 700,
                  border: "none",
                  cursor: "pointer",
                  fontSize: "1.08rem",
                  boxShadow: "0 2px 8px #22223b22",
                  transition: "background 0.2s",
                }}
              >
                Entrar
              </button>
              <a
                href="/"
                style={{
                  fontSize: "0.95rem",
                  textDecoration: "underline",
                  color: "#218847",
                  fontWeight: 500,
                  marginTop: "0.2rem",
                  letterSpacing: 0.5,
                }}
              >
                Resetar Senha
              </a>
            </form>
          </div>

          {/* Lado direito - Imagem */}
          <div
            style={{
              width: "50%",
              background: "linear-gradient(135deg, #000 0%, #1f1f3b 100%)", // gradient preto
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "1rem",
            }}
          >
            <img
              src="/logobranco.png"
            />
          </div>
        </div>

        {/* Rodapé - BRMS */}
        <div
          style={{
            position: "absolute",
            bottom: "1rem",
            fontSize: "1rem",
            fontWeight: "bold",
            color: "white",
            letterSpacing: 1,
            textShadow: "0 2px 8px #22223b22"
          }}
        >
          BRMS
        </div>

        {/* Botão tema claro/escuro */}
        <button
          onClick={alternarTema}
          style={{
            position: "fixed",
            bottom: "20px",
            right: "20px",
            background: "#22223b",
            color: "#fff",
            padding: "0.7rem 1.4rem",
            borderRadius: "9999px",
            border: "none",
            fontWeight: "bold",
            cursor: "pointer",
            fontSize: "1.05rem",
            boxShadow: "0 2px 8px #22223b22",
            zIndex: 2, // Garante que o botão fique acima de outros elementos
          }}
        >
          {/*isEscuro ? "🌞 Claro" : "🌙 Escuro"*/}
          
        </button>
      </div>
    </div>
  );
}
