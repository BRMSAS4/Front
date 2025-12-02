import React, { useState } from "react";
import BotaoPadrao from "@/components/Button/BotaoPadrao";
import InputForm from "@/components/Form/InputForm";
import SelectModal from "@/components/GetApi/ModalGet";
import { useUserContext } from "@/contexts/UserContext";

interface Empresa {
  id: number;
  codigo: string;
  nome_fantasia: string;
}

interface Filial {
  id: number;
  codigo: string;
  nome_fantasia: string;
}

const camposPorTipo = {
  picking: [
    { name: "empresa", label: "Empresa", type: "inputform" },
    { name: "filial", label: "Filial", type: "inputform" },
    { name: "tipo", label: "Tipo", type: "text" },
    { name: "numero", label: "Número", type: "text" },
    { name: "codigo", label: "Código", type: "text" },
    { name: "codigoFormatado", label: "Código Formatado", type: "text" },
    { name: "fixo", label: "Fixo", type: "text" },
  ],
  endereco: [
    { name: "empresa", label: "Empresa", type: "inputform" },
    { name: "filial", label: "Filial", type: "inputform" },
    { name: "tipo", label: "Tipo", type: "text" },
    { name: "numero", label: "Número", type: "text" },
    { name: "codigo", label: "Código", type: "text" },
    { name: "codigoFormatado", label: "Código Formatado", type: "text" },
  ],
  packinglist: [
    { name: "empresa", label: "Empresa", type: "inputform" },
    { name: "filial", label: "Filial", type: "inputform" },
    { name: "os", label: "OS", type: "text" },
    { name: "volume", label: "Volume", type: "text" },
    { name: "itens", label: "Itens", type: "text" },
    { name: "conferente", label: "Conferente", type: "text" },
    { name: "separador", label: "Separador", type: "text" },
  ],
  uz: [
    { name: "empresa", label: "Empresa", type: "inputform" },
    { name: "filial", label: "Filial", type: "inputform" },
    { name: "numero", label: "Número", type: "text" },
  ],
  pallet: [
    { name: "empresa", label: "Empresa", type: "inputform" },
    { name: "filial", label: "Filial", type: "inputform" },
    { name: "numero", label: "Número", type: "text" },
  ],
};

export default function ImpressaoEtiquetas() {
  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [tipo, setTipo] = useState("picking");
  const [form, setForm] = useState<{ [key: string]: string }>({});

  // Gatilha empresa e filial do contexto ao montar ou mudar
  React.useEffect(() => {
    setForm(f => ({
      ...f,
      empresa: empresaSelecionada,
      filial: filialSelecionada
    }));
  }, [empresaSelecionada, filialSelecionada]);

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleImprimir() {
    alert(`Imprimindo etiqueta do tipo ${tipo}:\n${JSON.stringify(form, null, 2)}`);
  }

  const campos = camposPorTipo[tipo];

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
        Impressão de Etiquetas
      </h2>
      <div style={{ marginBottom: 16 }}>
        <label style={{ fontWeight: "bold", color: "#070707" }}>Tipo de Etiqueta:</label>
        <select
          value={tipo}
          onChange={e => { setTipo(e.target.value); setForm({}); }}
          style={{
            marginLeft: 8,
            padding: "0.4rem 0.7rem",
            borderRadius: "6px",
            border: "1px solid #000000",
            fontSize: "1rem"
          }}
        >
          <option value="picking">Picking</option>
          <option value="endereco">Endereço</option>
          <option value="packinglist">Packing List</option>
          <option value="uz">UZ</option>
          <option value="pallet">Pallet Separação</option>
        </select>
      </div>
      <form onSubmit={e => { e.preventDefault(); handleImprimir(); }}>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
          {campos.map((campo) => (
            <InputForm
              key={campo.name}
              label={campo.label}
              name={campo.name}
              value={form[campo.name] || ""}
              onChange={handleChange}
              maxLength={campo.name === "empresa" ? 2 : campo.name === "filial" ? 4 : 128}
              flex={undefined}
              onSearch={
                campo.name === "empresa"
                  ? () => setShowModalEmpresa(true)
                  : campo.name === "filial"
                  ? () => {
                      if (!form.empresa) {
                        alert("Selecione primeiro uma empresa!");
                        return;
                      }
                      setShowModalFilial(true);
                    }
                  : undefined
              }
              style={{
                padding: '0.4rem 0.7rem',
                borderRadius: '6px',
                border: '1px solid #b0bec5',
                fontSize: '1rem'
              }}
            />
          ))}
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem", marginTop: 24 }}>
          <BotaoPadrao
            label="Cancelar"
            type="button"
            onClick={() => setForm({})}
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
            label="Imprimir"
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
          url="http://209.97.151.222:8003/api/v1/empresa/"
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
          url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${form.empresa}`}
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