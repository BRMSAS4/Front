import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { refreshTokenIfNeeded } from "@/utils/auth";

export default function ResetPasswordPage() {
  const [email, setEmail] = useState("");
  const router = useRouter(); 
  
    /* ✅ Verifica o token na primeira renderização
    useEffect(() => {
        const validarToken = async () => {
        const token = await refreshTokenIfNeeded();
        if (!token) {
          alert("Sessão expirada ou não autenticada. Faça login novamente.");
          localStorage.clear();//addd 16h18
          router.push('/'); // redireciona para o login
        }
      };
  
      validarToken();
    }, [router]);//teste token*/
  

  const handleReset = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch("http://159.65.242.223:8003/api/v1/accounts/index/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ email }),
      });

      const data = await response.json();

      if (response.ok) {
        alert("✅ E-mail de redefinição enviado com sucesso!");
      } else {
        throw new Error(data?.message || "Erro inesperado no servidor");
      }
    } catch (error) {
      alert("❌ Erro ao enviar redefinição: " + error.message);
    }
  };

  return (
    <div style={{ minHeight: '100vh', backgroundColor: 'black', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      
      <div style={{ 
        backgroundColor: '#030303', 
        color: 'white', padding: '2rem', 
        borderRadius: '1rem', 
        boxShadow: '0 0 10px rgb(255, 255, 255)', 
        width: '100%', 
        maxWidth: '400px' 
        }}>

        
    <div style={{ display: 'flex', alignItems: 'center', gap: '1rem',marginBottom: '1.5rem' }}>
      <img
      src="/logo.jpeg"
      alt="Logo da BR Motorsport"
      style={{ width: '80px', height: 'auto' }} />
        <h1 style={{ fontSize: '1.875rem', fontWeight: 'bold', margin: 0 }}>Redefinir Senha</h1>
    </div>

        <form onSubmit={handleReset} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <div>
            <label htmlFor="email" style={{ display: 'block', fontSize: '0.875rem', marginBottom: '0.25rem'  }}>E-mail:</label>
            <input          BRFATU
              type="email"
              id="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              style={{ width: '100%', padding: '0.5rem 1rem', borderRadius: '0.5rem', backgroundColor: '#27272a', border: '1px solid #3f3f46', outline: 'none' }}
              placeholder="Digite seu e-mail para redefinição"
              required
            />
          </div>

          <button
            type="submit"
            style={{ width: '100%', backgroundColor: '#3b82f6', color: 'white', padding: '0.5rem', borderRadius: '0.5rem', fontWeight: '600', border: 'none', cursor: 'pointer' }}
          >
            Enviar Redefinição
          </button>
        </form>
      </div>
    </div>
  );
}

/*export default function MenuPage() {
  const { tema } = useTheme();
  const isEscuro = tema === 'escuro';

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: isEscuro ? 'black' : 'white',
      color: isEscuro ? 'white' : 'black',
      padding: '2rem'
    }}>
      <h1>Menu do Sistema</h1>
      <p>Este conteúdo respeita o tema escolhido no login.</p>
    </div>
  );
}*/
