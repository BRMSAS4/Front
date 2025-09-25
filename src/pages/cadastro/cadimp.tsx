import React, { useState } from "react";
import InputForm from "@/components/Form/InputForm";
import BotaoPadrao from "@/components/Button/BotaoPadrao";
import SelectModal from "@/components/GetApi/ModalGet";

interface Empresa {
  codigo: string;
  nome_fantasia: string;
}
interface Filial {
  codigo: string;
  nome_fantasia: string;
}

export default function CadImpressaoEtiquetas() {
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
    <div style={{ maxWidth: 500, margin: "32px auto", padding: 24, border: "1px solid #ccc", borderRadius: 8 }}>
      <h2 style={{ marginBottom: 24 }}>Cadastro Impressão de Etiquetas</h2>
      <form onSubmit={handleSubmit}>
        <InputForm
          label="Empresa"
          name="empresa"
          value={form.empresa}
          onChange={handleChange}
          maxLength={2}
          flex={undefined}
          onSearch={() => setShowModalEmpresa(true)}
        />
        <InputForm
          label="Filial"
          name="filial"
          value={form.filial}
          onChange={handleChange}
          maxLength={4}
          flex={undefined}
          onSearch={() => setShowModalFilial(true)}
        />
        <InputForm
          label="Código"
          name="codigo"
          value={form.codigo}
          onChange={handleChange}
          maxLength={16}
          flex={undefined}
          onSearch={undefined}
        />
        <InputForm
          label="IP Local"
          name="ip_local"
          value={form.ip_local}
          onChange={handleChange}
          maxLength={16}
          flex={undefined}
          onSearch={undefined}
        />
        <InputForm
          label="IP Público"
          name="ip_publico"
          value={form.ip_publico}
          onChange={handleChange}
          maxLength={16}
          flex={undefined}
          onSearch={undefined}
        />
        <InputForm
          label="Porta"
          name="porta"
          value={form.porta}
          onChange={handleChange}
          maxLength={8}
          flex={undefined}
          onSearch={undefined}
        />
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
          />
          <BotaoPadrao
            label="Salvar"
            type="submit"
            onClick={undefined}
            tipo="verde"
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