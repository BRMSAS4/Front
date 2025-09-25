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

export default function UsuarioXEtiqueta() {
  const [form, setForm] = useState({
    empresa: "",
    filial: "",
    user: "",
    impressora: "",
    funcao: "",
  });

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    alert(`Amarração enviada:\n${JSON.stringify(form, null, 2)}`);
    // Aqui você pode enviar para a API
  }

  return (
    <div style={{ maxWidth: 500, margin: "32px auto", padding: 24, border: "1px solid #ccc", borderRadius: 8 }}>
      <h2 style={{ marginBottom: 24 }}>Amarração Usuário x Impressão</h2>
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
          label="Usuário"
          name="user"
          value={form.user}
          onChange={handleChange}
          maxLength={32}
          flex={undefined}
          onSearch={undefined}
        />
        <InputForm
          label="Impressora"
          name="impressora"
          value={form.impressora}
          onChange={handleChange}
          maxLength={32}
          flex={undefined}
          onSearch={undefined}
        />
        <InputForm
          label="Função"
          name="funcao"
          value={form.funcao}
          onChange={handleChange}
          maxLength={32}
          flex={undefined}
          onSearch={undefined}
        />
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem", marginTop: 24 }}>
          <BotaoPadrao
            label="Cancelar"
            onClick={() => setForm({
              empresa: "",
              filial: "",
              user: "",
              impressora: "",
              funcao: "",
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