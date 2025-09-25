'use client';
import React, { useState } from "react";
import FormCad, { Field } from "@/components/Form/FormCad";
import BotaoPadrao from "@/components/Button/BotaoPadrao";
import InputForm from "@/components/Form/InputForm";
import SelectModal from "@/components/GetApi/ModalGet";

export default function CadPicking() {
  const [form, setForm] = useState({
    empresa: "",
    filial: "",
    armazem: "",
    codigo: "",
    fixo: true,
    capacidade_max: "",
    capacidade_min: "",
    ativo: true,
    tipo_bloqueio: "",
    rua: "",
    bloco: "",
    nivel: "",
    produto: "",
  });

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        alert("❌ Usuário não autenticado. Faça login novamente.");
        return;
      }

      //const payload = { ...form, ativo: true };//campo ativo sempre
      console.log("Enviando dados:", form);

      const response = await fetch("http://159.65.242.223:8003/api/v1/picking/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form), // Envia o form diretamente como payload
      });

      if (response.ok) {
        alert("✅ Picking cadastrada com sucesso!");
        setForm({
          empresa: "",
          filial: "",
          armazem: "",
          codigo: "",
          fixo: true,
          capacidade_max: "",
          capacidade_min: "",
          ativo: true,
          tipo_bloqueio: "",
          rua: "",
          bloco: "",
          nivel: "",
          produto: "",
        });
      } else {
        const errorData = await response.json();
        alert(`❌ Erro ao cadastrar Picking: ${errorData.message || "Verifique os dados."}`);
      }
    } catch (error) {
      console.error("Erro ao enviar os dados:", error);
      alert("❌ Erro ao enviar os dados. Verifique o console para mais detalhes.");
    }
  };

  const fields: Field[] = [
    { name: "armazem", label: "Armazém", value: form.armazem, onChange: handleChange, maxLength: 16 },
    { name: "codigo", label: "Código", value: form.codigo, onChange: handleChange, maxLength: 16 },
    { name: "capacidade_max", label: "Capacidade Máxima", value: form.capacidade_max, onChange: handleChange, maxLength: 16 },
    { name: "capacidade_min", label: "Capacidade Mínima", value: form.capacidade_min, onChange: handleChange, maxLength: 16 },
    { name: "tipo_bloqueio", label: "Tipo Bloqueio", value: form.tipo_bloqueio, onChange: handleChange, maxLength: 16 },
    { name: "rua", label: "Rua", value: form.rua, onChange: handleChange, maxLength: 16 },
    { name: "bloco", label: "Bloco", value: form.bloco, onChange: handleChange, maxLength: 16 },
    { name: "nivel", label: "Nível", value: form.nivel, onChange: handleChange, maxLength: 16 },
  ];

  return (
    <>
      <FormCad fields={fields} onSubmit={handleSubmit} caminho="Cadastro > Picking">
        {/* Campo Empresa com SelectModal */}
        <InputForm
          label="Empresa"
          name="empresa"
          value={form.empresa}
          onChange={handleChange}
          maxLength={2}
          onSearch={() => setShowModalEmpresa(true)} flex={undefined}        />
        {showModalEmpresa && (
          <SelectModal
            title="Selecionar Empresa"
            url="http://159.65.242.223:8003/api/v1/empresa/"
            displayField={(item: any) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(empresa: any) => {
              setForm({ ...form, empresa: empresa.codigo, filial: "" });
              setShowModalEmpresa(false);
            }}
            onClose={() => setShowModalEmpresa(false)}
          />
        )}

        {/* Campo Filial com SelectModal */}
        <InputForm
          label="Filial"
          name="filial"
          value={form.filial}
          onChange={handleChange}
          maxLength={4}
          onSearch={() => {
            if (!form.empresa) {
              alert("Selecione primeiro uma empresa!");
              return;
            }
            setShowModalFilial(true);
          } } flex={undefined}        />
        {showModalFilial && (
          <SelectModal
            title="Selecionar Filial"
            url={`http://159.65.242.223:8003/api/v1/filial/?empresa=${form.empresa}`}
            displayField={(item: any) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(filial: any) => {
              setForm({ ...form, filial: filial.codigo });
              setShowModalFilial(false);
            }}
            onClose={() => setShowModalFilial(false)}
          />
        )}

        {/* Campos Ativo e Fixo na última linha */}
        <div style={{ display: "flex", gap: "1rem", justifyContent: "flex-start", marginTop: "1rem" }}>
          {/*<InputForm
            label="Ativo"
            name="ativo"
            value={form.ativo}
            onChange={handleChange}
            type="checkbox" flex={undefined} maxLength={undefined} onSearch={undefined}          />*/}
          <InputForm
            label="Fixo"
            name="fixo"
            value={form.fixo}
            onChange={handleChange}
            type="checkbox" flex={undefined} maxLength={undefined} onSearch={undefined}          />
        </div>
        {/* Campo Produto aparece apenas se fixo for true */}
          {form.fixo && (
            <div style={{ marginTop: "1rem" }}>
              <InputForm
              label="Produto"
              name="produto"
              value={form.produto}
              onChange={handleChange}
              maxLength={20} flex={undefined} onSearch={undefined}              />
            </div>
          )}

        <div style={{ display: "flex", gap: "1rem", justifyContent: "flex-end", marginTop: "1rem" }}>
          <BotaoPadrao
            label="Cancelar"
            type="button"
            onClick={() =>
              setForm({
                empresa: "",
                filial: "",
                armazem: "",
                codigo: "",
                fixo: true,
                capacidade_max: "",
                capacidade_min: "",
                ativo: true,
                tipo_bloqueio: "",
                rua: "",
                bloco: "",
                nivel: "",
                produto: "",
              })
            }
            tipo="vermelho"
          />
          <BotaoPadrao label="Salvar" type="submit" tipo="verde" onClick={undefined} />
        </div>
      </FormCad>
    </>
  );
}