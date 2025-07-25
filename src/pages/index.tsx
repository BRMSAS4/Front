'use client';
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTheme } from "@/contexts/ThemeContext";

export default function LoginPage() {
  const [email, setEmail] = useState<string>("");
  const [senha, setSenha] = useState<string>("");
  const [lembrar, setLembrar] = useState(false);
  const { tema, alternarTema } = useTheme();
  const router = useRouter();

  const isEscuro = tema === "escuro";

  const handleLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const response = await fetch("http://159.65.242.223:8003/api/v1/accounts/login/", {
        method: "POST",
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
        localStorage.setItem("loginTimestamp", Date.now().toString());

        alert("✅ Login bem-sucedido! " + (data.message || ""));
        router.push("/menupage");
      } else {
        alert("❌ Erro no login: " + (data.message || "Verifique os dados."));
      }
    } catch (err: any) {
      alert("❌ Erro na requisição: " + err.message);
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
          color: isEscuro ? "white" : "black",
        }}
      >
        {/* Card Central */}
        <div
          style={{
            display: "flex",
            width: "700px",
            height: "420px",
            justifyContent: "center",
            backgroundColor: isEscuro ? "#1f1f1f" : "#ffffff",
            borderRadius: "1rem",
            boxShadow: isEscuro
              ? "0 0 12px rgb(255, 255, 255)"
              : "0 0 12px rgba(0, 0, 0, 0.1)",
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
            }}
          >
            <h2 style={{ fontSize: "1.8rem", marginBottom: "1rem", fontWeight: "bold" }}>
              Login
            </h2>

            <form onSubmit={handleLogin} style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
              <input
                type="email"
                placeholder="Usuário"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{
                  padding: "0.5rem",
                  borderRadius: "0.5rem",
                  border: "1px solid #ccc",
                  backgroundColor: isEscuro ? "#2c2c2c" : "#fff",
                  color: isEscuro ? "white" : "black",
                }}
                required
              />
              <input
                type="password"
                placeholder="Senha"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                style={{
                  padding: "0.5rem",
                  borderRadius: "0.5rem",
                  border: "1px solid #ccc",
                  backgroundColor: isEscuro ? "#2c2c2c" : "#fff",
                  color: isEscuro ? "white" : "black",
                }}
                required
              />
              <div style={{ display: "flex", alignItems: "center", gap: "0.5rem" }}>
                <input
                  type="checkbox"
                  checked={lembrar}
                  onChange={() => setLembrar(!lembrar)}
                />
                <label style={{ fontSize: "0.9rem" }}>Lembrar-me</label>
              </div>
              <button
                type="submit"
                style={{
                  backgroundColor: "#218847",
                  color: "white",
                  padding: "0.6rem",
                  borderRadius: "0.5rem",
                  fontWeight: "bold",
                  border: "none",
                  cursor: "pointer",
                }}
              >
                🚀 Entrar
              </button>
              <a
                href="/"
                style={{
                  fontSize: "0.85rem",
                  textDecoration: "underline",
                  color: "#3b82f6",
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
              backgroundColor: "#f3f4f6",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              padding: "1rem",
            }}
          >
            <img
              src="/.png"
              alt="Imagem"
              style={{ maxWidth: "90%", maxHeight: "90%", objectFit: "contain" }}
            />
          </div>
        </div>

        {/* Rodapé - BRMS */}
        <div
          style={{
            position: "absolute",
            bottom: "1rem",
            fontSize: "0.85rem",
            fontWeight: "bold",
            color: "white"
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
            backgroundColor: isEscuro ? "#f5f5f5" : "#222",
            color: isEscuro ? "#222" : "#f5f5f5",
            padding: "0.6rem 1.2rem",
            borderRadius: "9999px",
            border: "none",
            fontWeight: "bold",
            cursor: "pointer",
            boxShadow: "0 0 8px rgba(0,0,0,0.2)",
          }}
        >
          {isEscuro ? "🌞 Claro" : "🌙 Escuro"}
        </button>
      </div>
    </div>
  );
}
