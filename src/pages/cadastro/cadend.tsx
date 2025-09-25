import React, { useState } from "react";
import FormCad, { Field } from "@/components/Form/FormCad";
import BotaoPadrao from "@/components/Button/BotaoPadrao";

export default function CadastroEndereco() {
  const [form, setForm] = useState({
    codigo: "",
    capacidade_max: "",
    capacidade_min: "",
    empresa: "",
    filial: "",
    armazem: "",
    tipo: "",
    bloqueio: "",
    rua: "",
    bloco: "",
    nivel: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        alert("❌ Usuário não autenticado. Faça login novamente.");
        return;
      }

      const response = await fetch("http://159.65.242.223:8003/api/v1/endereco/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form),
      });

      if (response.ok) {
        alert("✅ Endereço cadastrado com sucesso!");
        setForm({
          codigo: "",
          capacidade_max: "",
          capacidade_min: "",
          empresa: "",
          filial: "",
          armazem: "",
          tipo: "",
          bloqueio: "",
          rua: "",
          bloco: "",
          nivel: "",
        });
      } else {
        const errorData = await response.json();
        alert(`❌ Erro ao cadastrar endereço: ${errorData.message || "Verifique os dados."}`);
      }
    } catch (error) {
      console.error("Erro ao enviar os dados:", error);
      alert("❌ Erro ao enviar os dados. Verifique o console para mais detalhes.");
    }
  };

  const fields: Field[] = [
    { name: "codigo", label: "Código", value: form.codigo, onChange: handleChange, maxLength: 16 },
    { name: "capacidade_max", label: "Capacidade Máxima", value: form.capacidade_max, onChange: handleChange, maxLength: 16 },
    { name: "capacidade_min", label: "Capacidade Mínima", value: form.capacidade_min, onChange: handleChange, maxLength: 16 },
    { name: "empresa", label: "Empresa", value: form.empresa, onChange: handleChange, maxLength: 2 },
    { name: "filial", label: "Filial", value: form.filial, onChange: handleChange, maxLength: 4 },
    { name: "armazem", label: "Armazém", value: form.armazem, onChange: handleChange, maxLength: 16 },
    { name: "tipo", label: "Tipo", value: form.tipo, onChange: handleChange, maxLength: 16 },
    { name: "bloqueio", label: "Bloqueio", value: form.bloqueio, onChange: handleChange, maxLength: 16 },
    { name: "rua", label: "Rua", value: form.rua, onChange: handleChange, maxLength: 16 },
    { name: "bloco", label: "Bloco", value: form.bloco, onChange: handleChange, maxLength: 16 },
    { name: "nivel", label: "Nível", value: form.nivel, onChange: handleChange, maxLength: 16 },
  ];

  return (
    <FormCad fields={fields} onSubmit={handleSubmit} caminho="Cadastro > Endereço">
      <BotaoPadrao
        label="Cancelar"
        type="button"
        onClick={() =>
          setForm({
            codigo: "",
            capacidade_max: "",
            capacidade_min: "",
            empresa: "",
            filial: "",
            armazem: "",
            tipo: "",
            bloqueio: "",
            rua: "",
            bloco: "",
            nivel: "",
          })
        }
        tipo="vermelho"
      />
      <BotaoPadrao label="Salvar" type="submit" tipo="verde" onClick={undefined} />
    </FormCad>
  );
}