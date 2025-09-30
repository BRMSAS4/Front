import React, { useState } from "react";
import InputForm from "@/components/Form/InputForm";
import BotaoPadrao from "@/components/Button/BotaoPadrao";
import SelectModal from "@/components/GetApi/ModalGet";
import { useUserContext } from "@/contexts/UserContext";

interface Empresa {
  codigo: string;
  nome_fantasia: string;
}
interface Filial {
  codigo: string;
  nome_fantasia: string;
}

export default function CadImpressaoEtiquetas() {
  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [form, setForm] = useState({
    empresa: "",
    filial: "",
    codigo: "",
    ip_local: "",
    ip_publico: "",
    porta: "",
  });

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  // Gatilha empresa e filial do contexto ao montar ou mudar
  React.useEffect(() => {
    setForm(f => ({
      ...f,
      empresa: empresaSelecionada,
      filial: filialSelecionada
    }));
  }, [empresaSelecionada, filialSelecionada]);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();

    try {
      // Obtém o token de autenticação do localStorage
      const token = localStorage.getItem("accessToken");

      if (!token) {
        alert("❌ Usuário não autenticado. Faça login novamente.");
        return;
      }

      const response = await fetch("http://159.65.242.223:8003/api/v1/setup-printer/printer/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // Adiciona o token no cabeçalho
        },
        body: JSON.stringify(form), // Envia os dados do formulário
      });

      if (response.ok) {
        alert("✅ Impressora cadastrada com sucesso!");
        setForm({
          empresa: "",
          filial: "",
          codigo: "",
          ip_local: "",
          ip_publico: "",
          porta: "",
        });
      } else {
        const errorData = await response.json();
        alert(`❌ Erro ao cadastrar impressora: ${errorData.message || "Verifique os dados."}`);
      }
    } catch (error) {
      console.error("Erro ao enviar os dados:", error);
      alert("❌ Erro ao enviar os dados. Verifique o console para mais detalhes.");
    }
  }

  return (
    <div
      style={{
        maxWidth: 500,
        margin: "32px 0 32px 32px",
        padding: 24,
        borderRadius: 12,
        background: "linear-gradient(90deg, #f5f7fa 0%, #c3cfe2 100%)",
        boxShadow: "0 2px 12px #0001",
        fontFamily: "Arial, sans-serif"
      }}
    >
      <h2
        style={{
          marginBottom: 24,
          fontSize: "1.7rem",
          fontWeight: "bold",
          color: "#000000",
          letterSpacing: 1,
          textShadow: "0 2px 8px #1976d222"
        }}
      >
        Cadastro Impressão de Etiquetas
      </h2>
      <form onSubmit={handleSubmit}>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
          <InputForm
            label="Empresa"
            name="empresa"
            value={form.empresa}
            onChange={handleChange}
            maxLength={2}
            flex={undefined}
            onSearch={() => setShowModalEmpresa(true)}
            style={{
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              border: '1px solid #b0bec5',
              fontSize: '1rem'
            }}
          />
          <InputForm
            label="Filial"
            name="filial"
            value={form.filial}
            onChange={handleChange}
            maxLength={4}
            flex={undefined}
            onSearch={() => setShowModalFilial(true)}
            style={{
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              border: '1px solid #b0bec5',
              fontSize: '1rem'
            }}
          />
          <InputForm
            label="Código"
            name="codigo"
            value={form.codigo}
            onChange={handleChange}
            maxLength={16}
            flex={undefined}
            onSearch={undefined}
            style={{
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              border: '1px solid #b0bec5',
              fontSize: '1rem'
            }}
          />
          <InputForm
            label="IP Local"
            name="ip_local"
            value={form.ip_local}
            onChange={handleChange}
            maxLength={16}
            flex={undefined}
            onSearch={undefined}
            style={{
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              border: '1px solid #b0bec5',
              fontSize: '1rem'
            }}
          />
          <InputForm
            label="IP Público"
            name="ip_publico"
            value={form.ip_publico}
            onChange={handleChange}
            maxLength={16}
            flex={undefined}
            onSearch={undefined}
            style={{
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              border: '1px solid #b0bec5',
              fontSize: '1rem'
            }}
          />
          <InputForm
            label="Porta"
            name="porta"
            value={form.porta}
            onChange={handleChange}
            maxLength={8}
            flex={undefined}
            onSearch={undefined}
            style={{
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              border: '1px solid #b0bec5',
              fontSize: '1rem'
            }}
          />
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem", marginTop: 24 }}>
          <BotaoPadrao
            label="Cancelar"
            onClick={() => setForm({
              empresa: "",
              filial: "",
              codigo: "",
              ip_local: "",
              ip_publico: "",
              porta: "",
            })}
            tipo="vermelho"
            style={{
              minWidth: '80px',
              height: '32px',
              fontSize: '0.95rem',
              padding: '0 12px',
              borderRadius: '6px'
            }}
          />
          <BotaoPadrao
            label="Salvar"
            type="submit"
            onClick={undefined}
            tipo="verde"
            style={{
              minWidth: '90px',
              height: '32px',
              fontSize: '0.95rem',
              padding: '0 12px',
              borderRadius: '6px'
            }}
          />
        </div>
      </form>
      {showModalEmpresa && (
        <SelectModal
          title="Selecionar Empresa"
          url="http://159.65.242.223:8003/api/v1/empresa/"
          displayField={(item: Empresa) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(empresa: Empresa) => {
            setForm(f => ({ ...f, empresa: empresa.codigo, filial: "" }));
            setShowModalEmpresa(false);
          }}
          onClose={() => setShowModalEmpresa(false)}
        />
      )}
      {showModalFilial && (
        <SelectModal
          title="Selecionar Filial"
          url={`http://159.65.242.223:8003/api/v1/filial/?empresa=${form.empresa}`}
          displayField={(item: Filial) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(filial: Filial) => {
            setForm(f => ({ ...f, filial: filial.codigo }));
            setShowModalFilial(false);
          }}
          onClose={() => setShowModalFilial(false)}
        />
      )}
    </div>
  );
}