import React, { useState } from "react";
import InputForm from "@/components/Form/InputForm";
import BotaoPadrao from "@/components/Button/BotaoPadrao";
import SelectModal from "@/components/GetApi/ModalGet";

// Adicione a interface Filial
interface Filial {
  codigo: string;
  nome_fantasia: string;
}

const funcoes = [
  {
    funcao: "Picking",
    descricao: "Impressão de etiquetas de picking",
    exemplo: "PCKG-001-001-001-001",
    tipo: "PCKG",
    fixo: ["S", "N"],
    campos_substituives: ["{{empresa}}", "{{filial}}", "{{fixo}}", "{{codigo}}", "{{codigo_barra}}"],
  },
  {
    funcao: "Endereco",
    descricao: "Impressão de etiquetas de endereço",
    exemplo: "PADR-001-001-001-001",
    tipo: "PADR",
    fixo: ["S", "N"],
    campos_substituives: ["{{empresa}}", "{{filial}}", "{{tipo}}", "{{fixo}}", "{{codigo}}", "{{codigo_barra}}"],
  },
  {
    funcao: "Packing_List",
    descricao: "Impressão de etiquetas de Packing List / Volumes",
    exemplo: "125235",
    campos_substituives: [
      "{{empresa}}",
      "{{filial}}",
      "{{conferente}}",
      "{{volume}}",
      "{{os}}",
      { produtos: ["{{l_produto}}", "{{l_quantidade}}"] },
    ],
  },
  {
    funcao: "UZ",
    descricao: "Impressão de etiquetas de UZ",
    campos_substituives: ["{{empresa}}", "{{filial}}", "{{Numero}}", "{{data_criacao}}", "{{usuario}}"],
  },
  {
    funcao: "Pallet_Separacao",
    descricao: "Impressão de etiquetas de Pallet de Separação",
    campos_substituives: ["{{empresa}}", "{{filial}}", "{{Numero}}", "{{data_criacao}}", "{{usuario}}"],
  },
];

export default function CadastroEtiqueta() {
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [funcaoSelecionada, setFuncaoSelecionada] = useState(funcoes[0]);
  const [form, setForm] = useState({
    empresa: "",
    filial: "",
    nome: "",
    estrutura: "",
  });

  function handleChange(e: React.ChangeEvent<HTMLInputElement>) {
    setForm({ ...form, [e.target.name]: e.target.value });
  }

  function handleFuncaoChange(e: React.ChangeEvent<HTMLSelectElement>) {
    const funcao = funcoes.find((f) => f.funcao === e.target.value);
    if (funcao) {
      setFuncaoSelecionada(funcao);
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    console.log("Dados enviados:", form, "Função selecionada:", funcaoSelecionada);
    alert("Cadastro realizado com sucesso!");
  }

  return (
    <div
      style={{

      }}
    >
      <h2
        style={{
          marginBottom: 24,
          fontSize: "1.7rem",
          fontWeight: "bold",
          color: "#050505",
          letterSpacing: 1,
          textShadow: "0 2px 8px #1976d222",
        }}
      >
        Cadastro de Etiqueta
      </h2>
      <form onSubmit={handleSubmit}>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
          <label>
            <>
              <span style={{ fontWeight: 'bold', color: '#000' }}>Função</span>{' '}
              <span style={{ color: 'red' }}>*</span>
            </>
            <select
              value={funcaoSelecionada.funcao}
              onChange={handleFuncaoChange}
              style={{
                padding: "0.4rem 0.7rem",
                borderRadius: "6px",
                border: "1px solid #b0bec5",
                fontSize: "1rem",
                width: "100%",
              }}
            >
              {funcoes.map((f) => (
                <option key={f.funcao} value={f.funcao}>
                  {f.funcao} - {f.descricao}
                </option>
              ))}
            </select>
          </label>
          <InputForm
            label={
              <>
                <span style={{ fontWeight: 'bold', color: '#000' }}>Empresa</span>{' '}
                <span style={{ color: 'red' }}>*</span>
              </>
            }
            name="empresa"
            value={form.empresa}
            onChange={handleChange}
            maxLength={2}
            onSearch={() => setShowModalEmpresa(true)}
            style={{
              padding: "0.4rem 0.7rem",
              borderRadius: "6px",
              border: "1px solid #b0bec5",
              fontSize: "1rem",
            }} placeholder={undefined} flex={undefined} estiloColunas={undefined}          />
          <InputForm
            label={
              <>
                <span style={{ fontWeight: 'bold', color: '#000' }}>Filial</span>{' '}
                <span style={{ color: 'red' }}>*</span>
              </>
            }
            name="filial"
            value={form.filial}
            onChange={handleChange}
            maxLength={4}
            onSearch={() => setShowModalFilial(true)}
            style={{
              padding: "0.4rem 0.7rem",
              borderRadius: "6px",
              border: "1px solid #b0bec5",
              fontSize: "1rem",
            }} placeholder={undefined} flex={undefined} estiloColunas={undefined}          />
          <InputForm
            label="Nome"
            name="nome"
            value={form.nome}
            onChange={handleChange}
            maxLength={64}
            style={{
              padding: "0.4rem 0.7rem",
              borderRadius: "6px",
              border: "1px solid #b0bec5",
              fontSize: "1rem",
            }} placeholder={undefined} flex={undefined} estiloColunas={undefined} onSearch={undefined}          />
          <InputForm
            label="Estrutura"
            name="estrutura"
            value={form.estrutura}
            onChange={handleChange}
            maxLength={7000}
            style={{
              padding: "0.4rem 0.7rem",
              borderRadius: "6px",
              border: "1px solid #b0bec5",
              fontSize: "1rem",
            }} placeholder={undefined} flex={undefined} estiloColunas={undefined} onSearch={undefined}          />
        </div>
        <div style={{ marginTop: 24 }}>
          <h3>Campos Substituíveis:</h3>
          <ul>
            {funcaoSelecionada.campos_substituives.map((campo, idx) => {
              if (typeof campo === "string") {
                return <li key={idx}>{campo}</li>;
              } else {
                return Object.entries(campo).map(([key, values]) => (
                  <li key={key}>
                    <b>{key}:</b> {values.join(", ")}
                  </li>
                ));
              }
            })}
          </ul>
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem", marginTop: 24 }}>
          <BotaoPadrao
            label="Cancelar"
            type="button"
            onClick={() =>
              setForm({
                empresa: "",
                filial: "",
                nome: "",
                estrutura: "",
              })
            }
            tipo="vermelho"
            style={{
              minWidth: "80px",
              height: "32px",
              fontSize: "0.95rem",
              padding: "0 12px",
              borderRadius: "6px",
            }}
          />
          <BotaoPadrao
            label="Salvar"
            type="submit"
            tipo="verde"
            style={{
              minWidth: "90px",
              height: "32px",
              fontSize: "0.95rem",
              padding: "0 12px",
              borderRadius: "6px",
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
            setForm((prev) => ({ ...prev, empresa: empresa.codigo, filial: "" }));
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
            setForm((prev) => ({ ...prev, filial: filial.codigo }));
            setShowModalFilial(false);
          }}
          onClose={() => setShowModalFilial(false)}
        />
      )}
    </div>
  );
}
