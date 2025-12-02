import React, { useState, useEffect } from "react";
import { apiClient } from "@/services/api/apiClient";
import { useUserContext } from "@/contexts/UserContext";
import { addNotification } from '@/components/Notificacao/notification';

import InputForm from "@/components/Form/InputForm";
import BotaoPadrao from "@/components/Button/BotaoPadrao";
import SelectModal from "@/components/GetApi/ModalGet";

export default function AmarraEtiqueta() {
  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [form, setForm] = useState({
    empresa: empresaSelecionada || "",
    filial: filialSelecionada || "",
    user: "",
    impressora: "",
    funcao: "",
  });
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [showModalUser, setShowModalUser] = useState(false);
  const [showModalImpressora, setShowModalImpressora] = useState(false);
  
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validação dos campos obrigatórios
    if (!form.empresa) {
      addNotification('warning', 'Atenção', 'O campo Empresa é obrigatório.');
      return;
    }
    if (!form.filial) {
      addNotification('warning', 'Atenção', 'O campo Filial é obrigatório.');
      return;
    }

    try {
      const response = await apiClient.post("/setup-user/vincular/", form);

      if (response?.status === 201 || response?.success) {
        addNotification('success', 'Sucesso', '✅ Usuário vinculado com sucesso!');
        setForm({
          empresa: empresaSelecionada || "",
          filial: filialSelecionada || "",
          user: "",
          impressora: "",
          funcao: "",
        });
      } else {
        addNotification(
          'danger',
          'Erro ao vincular usuário',
          `❌ Erro ao vincular usuário: ${response?.data?.message || "Verifique os dados."}`
        );
      }
    } catch (error) {
      console.error("Erro ao vincular usuário:", error);
      addNotification('danger', 'Erro', '❌ Erro ao vincular usuário. Verifique o console para mais detalhes.');
    }
  };

  useEffect(() => {
    if (!form.empresa || !form.filial) {
      console.warn("Empresa ou filial não selecionada. Modais podem não funcionar corretamente.");
    }
  }, [form.empresa, form.filial]);

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row-reverse",
        gap: "2rem",
        padding: "24px",
        borderRadius: "12px",
        background: "linear-gradient(90deg, #f5f7fa 0%, #c3cfe2 100%)",
        boxShadow: "0 2px 12px #0001",
        fontFamily: "Arial, sans-serif",
        maxWidth: "100%",
      }}
    >
      {/* Formulário */}
      <div
        style={{
          flex: 1,
          background: "#fff",
          borderRadius: "8px",
          boxShadow: "0 2px 8px #0001",
          padding: "2rem",
        }}
      >
        <h2
          style={{
            marginBottom: 24,
            fontSize: "1.7rem",
            fontWeight: "bold",
            color: "#000000",
            letterSpacing: 1,
            textShadow: "0 2px 8px #1976d222",
          }}
        >
          Amarração de Usuário com Impressora
        </h2>
        <form onSubmit={handleSubmit}>
          <div style={{ display: "flex", flexDirection: "column", gap: "1rem" }}>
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
              }} placeholder={undefined} flex={undefined} estiloColunas={undefined}            />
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
              }} placeholder={undefined} flex={undefined} estiloColunas={undefined}            />
            <InputForm
              label={
                <>
                  <span style={{ fontWeight: 'bold', color: '#000' }}>Usuário</span>{' '}
                  <span style={{ color: 'red' }}>*</span>
                </>
              }
              name="user"
              value={form.user}
              onChange={handleChange}
              maxLength={50}
              style={{
                padding: "0.4rem 0.7rem",
                borderRadius: "6px",
                border: "1px solid #b0bec5",
                fontSize: "1rem",
              }} placeholder={undefined} flex={undefined} estiloColunas={undefined} onSearch={undefined}            />
            <InputForm
              label={
                <>
                  <span style={{ fontWeight: 'bold', color: '#000' }}>Impressora</span>{' '}
                  <span style={{ color: 'red' }}>*</span>
                </>
              }
              name="impressora"
              value={form.impressora}
              onChange={handleChange}
              onSearch={() => {
                if (!form.empresa || !form.filial) {
                  addNotification('warning', 'Atenção', 'Selecione uma empresa e filial antes de continuar.');
                  return;
                }
                setShowModalImpressora(true);
              }}
              maxLength={50}
              style={{
                padding: "0.4rem 0.7rem",
                borderRadius: "6px",
                border: "1px solid #b0bec5",
                fontSize: "1rem",
              }} placeholder={undefined} flex={undefined} estiloColunas={undefined} onSearch={undefined}            />
            <div>
              <label style={{ fontWeight: 'bold', color: '#000', display: 'block' }}>
                Função <span style={{ color: 'red' }}>*</span>
              </label>
              <select
                name="funcao"
                value={form.funcao}
                onChange={handleChange}
                style={{
                  width: "100%",
                  padding: "0.4rem 0.7rem",
                  borderRadius: "6px",
                  border: "1px solid #b0bec5",
                  fontSize: "1rem",
                  fontFamily: "Arial, sans-serif",
                }}
              >
                <option value="">Selecione uma função</option>
                <option value="picking">Picking</option>
                <option value="packing_list">Packing List</option>
                <option value="uz">UZ</option>
                <option value="pallet_separacao">Pallet Separação</option>
                <option value="endereco">Endereço</option>
                <option value="volumes">Volumes</option>
                <option value="produto">Produto</option>
              </select>
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem", marginTop: 24 }}>
            <BotaoPadrao
              label="Cancelar"
              onClick={() =>
                setForm({
                  empresa: empresaSelecionada || "",
                  filial: filialSelecionada || "",
                  user: "",
                  impressora: "",
                  funcao: "",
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
            displayField={(item: { codigo: string; nome_fantasia: string }) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(empresa: { codigo: string }) => {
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
            displayField={(item: { codigo: string; nome_fantasia: string }) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(filial: { codigo: string }) => {
              setForm((prev) => ({ ...prev, filial: filial.codigo }));
              setShowModalFilial(false);
            }}
            onClose={() => setShowModalFilial(false)}
          />
        )}

          {showModalUser && (
            <SelectModal
              title="Selecionar Usuário"
              url={`http://209.97.151.222:8003/api/v1/user/?empresa=${form.empresa}&filial=${form.filial}`}
              displayField={(item: { id: string; nome: string }) => `${item.id} - ${item.nome}`}
              onSelect={(user: { id: string }) => {
                setForm((prev) => ({ ...prev, user: user.id }));
                setShowModalUser(false);
              }}
              onClose={() => setShowModalUser(false)}
            />
          )}

          {showModalImpressora && (
            <SelectModal
              title="Selecionar Impressora"
              url={`http://209.97.151.222:8003/api/v1/setup-printer/printer/?empresa=${form.empresa}&filial=${form.filial}`}
              displayField={(item: { id: string; nome: string }) => `${item.id} - ${item.nome}`}
              onSelect={(impressora: { id: string; nome: string }) => {
                setForm((prev) => ({ ...prev, impressora: impressora.nome })); // Atualiza o campo com o nome da impressora
                setShowModalImpressora(false); // Fecha o modal
              }}
              onClose={() => setShowModalImpressora(false)} // Fecha o modal
            />
          )}

      </div>
    </div>
  );
}
