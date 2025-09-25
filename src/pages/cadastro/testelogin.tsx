import React from "react";

export default function TesteLogin() {
  return (
    <div
      style={{
        minHeight: "100vh",
        width: "100vw",
        position: "relative",
        overflow: "hidden",
        fontFamily: "sans-serif",
        color: "#fff",
        background: `
          linear-gradient(to bottom,
            #010101 0%,
            #020202 15%,
            #1E3859 40%,
            #5E88BF 75%,
            #41A0F2 100%
          )
        `,
      }}
    >
      {/* Onda invertida no TOPO do fundo azul claro */}
      <svg
        style={{
          position: "absolute",
          bottom: "160px",
          left: 0,
          width: "100%",
          height: "160px",
          transform: "rotate(180deg)",
          zIndex: 1,
        }}
        viewBox="0 0 1440 320"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fill="#41A0F2"
          fillOpacity="0.25"
          d="M0,224L48,213.3C96,203,192,181,288,170.7C384,160,480,160,576,170.7C672,181,768,203,864,192C960,181,1056,139,1152,138.7C1248,139,1344,181,1392,202.7L1440,224V0H0Z"
        />
      </svg>

      {/* Logo */}
      <div
        style={{
          position: "absolute",
          top: "40px",
          width: "100%",
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          zIndex: 3,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <img
            src="/logo-brmotorsport.svg"
            alt="Logo"
            style={{ width: "40px", marginBottom: "8px" }}
          />
          <span style={{ fontWeight: 600, fontSize: "18px" }}>BRMotorSport</span>
        </div>
      </div>

      {/* Formulário */}
      <div
        style={{
          position: "relative",
          top: "35vh",
          zIndex: 3,
          textAlign: "center",
        }}
      >
        <h2 style={{ fontWeight: 500, fontSize: 20, marginBottom: 20 }}>Sign in</h2>

        <input
          type="email"
          placeholder="Email"
          style={{
            padding: "12px",
            borderRadius: "6px",
            border: "1px solid #5E88BF",
            outline: "none",
            width: "240px",
            fontSize: 14,
            background: "#1E3859",
            color: "#fff",
            textAlign: "center",
            marginBottom: "16px",
          }}
        />
        <br />

        <button
          style={{
            padding: "10px 28px",
            borderRadius: "6px",
            border: "none",
            backgroundColor: "#41A0F2",
            color: "#fff",
            fontWeight: 600,
            fontSize: 15,
            cursor: "pointer",
            boxShadow: "0 4px 10px rgba(65, 160, 242, 0.3)",
          }}
        >
          Confirm
        </button>
      </div>

      {/* Onda inferior */}
      <svg
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          width: "100%",
          height: "200px",
          zIndex: 2,
        }}
        viewBox="0 0 1440 320"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          fill="#41A0F2"
          fillOpacity="0.3"
          d="M0,224L48,213.3C96,203,192,181,288,170.7C384,160,480,160,576,170.7C672,181,768,203,864,192C960,181,1056,139,1152,138.7C1248,139,1344,181,1392,202.7L1440,224V320H0Z"
        />
      </svg>
    </div>
  );
}
