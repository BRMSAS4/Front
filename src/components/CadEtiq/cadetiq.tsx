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

export default function CadastroEtiqueta() {
  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [form, setForm] = useState({
    empresa: "",
    filial: "",
    nome: "",
    estrutura: "",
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
      console.log("Enviando dados:", form);
      const response = await fetch("http://209.97.151.222:8003/api/v1/setup-label/label/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`, // Adiciona o token no cabeçalho
        },
        body: JSON.stringify(form), // Envia os dados do formulário
      });

      if (response.ok) {
        alert("✅ Etiqueta cadastrada com sucesso!");
        setForm({
          empresa: "",
          filial: "",
          nome: "",
          estrutura: "",
        });
      } else {
        const errorData = await response.json();
        alert(`❌ Erro ao cadastrar etiqueta: ${errorData.message || "Verifique os dados."}`);
      }
    } catch (error) {
      console.error("Erro ao enviar os dados:", error);
      alert("❌ Erro ao enviar os dados. Verifique o console para mais detalhes.");
    }
  }

  return (
    <div
    >
      <h2
        style={{
          marginBottom: 24,
          fontSize: "1.7rem",
          fontWeight: "bold",
          color: "#050505",
          letterSpacing: 1,
          textShadow: "0 2px 8px #1976d222"
        }}
      >
        Cadastro de Etiqueta2
      </h2>
      <form onSubmit={handleSubmit}>
        <div style={{ flexDirection: "column", gap: "0.7rem" }}>
          <InputForm
            label={<>
              <span style={{ fontWeight: 'bold', color: '#000' }}>Empresa</span>{' '}
              <span style={{ color: 'red' }}>*</span>
            </>}
            name="empresa"
            value={form.empresa}
            onChange={handleChange}
            maxLength={2}
            onSearch={() => setShowModalEmpresa(true)}
            style={{
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              border: '1px solid #b0bec5',
              fontSize: '1rem',
            }} placeholder={undefined} flex={undefined} estiloColunas={undefined}          />
          <InputForm
            label={<>
              <span style={{ fontWeight: 'bold', color: '#000' }}>Filial</span>{' '}
              <span style={{ color: 'red' }}>*</span>
            </>}
            name="filial"
            value={form.filial}
            onChange={handleChange}
            maxLength={4}
            onSearch={() => setShowModalFilial(true)}
            style={{
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              border: '1px solid #b0bec5',
              fontSize: '1rem',
            }} placeholder={undefined} flex={undefined} estiloColunas={undefined}          />
          <InputForm
            label={<>
              <span style={{ fontWeight: 'bold', color: '#000' }}>Função</span>{' '}
              <span style={{ color: 'red' }}>*</span>
            </>}
            name="nome"
            value={form.nome}
            onChange={handleChange}
            maxLength={64}
            style={{
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              border: '1px solid #b0bec5',
              fontSize: '1rem',
            }} placeholder={undefined} flex={undefined} estiloColunas={undefined} onSearch={undefined}          />
          <InputForm
            label="Estrutura"
            name="estrutura"
            value={form.estrutura}
            onChange={handleChange}
            maxLength={7000}
            flex={undefined}
            onSearch={undefined}
            style={{
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              border: '1px solid #b0bec5',
              fontSize: '1rem'
            }} placeholder={undefined} estiloColunas={undefined}          />
        </div>
        <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem", marginTop: 24 }}>
          <BotaoPadrao
            label="Cancelar"
            type="button"
            onClick={() => setForm({
              empresa: "",
              filial: "",
              nome: "",
              estrutura: "",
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