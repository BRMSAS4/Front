import React, { useState } from "react";
import { useUserContext } from "@/contexts/UserContext";
import { apiClient } from '@/services/api/apiClient';
import { addNotification } from '@/components/Notificacao/notification';

import InputForm from "@/components/Form/InputForm";
import BotaoPadrao from "@/components/Button/BotaoPadrao";
import SelectModal from "@/components/GetApi/ModalGet";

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
export default function CadastroEtiqueta() {
  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [form, setForm] = useState({
    empresa: empresaSelecionada || "",
    filial: filialSelecionada || "",
    funcao: "",
    estrutura: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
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
      const token = localStorage.getItem("accessToken");
      if (!token) {
        addNotification('danger', 'Erro', '❌ Usuário não autenticado. Faça login novamente.');
        return;
      }

      const estruturaPadrao = `^XA
 
~TA000~JSN^LT0^MNW^MTD^PON^PMN^LH0,0^JMA^PR4,4^MD15^LRN^CI0
^MMT
^PW818
^LL0242
^LS0
^FO32,0^GFA,01536,01536,00016,:Z64:
eJztkTFOwzAUht+rlZgBJSNLim9AM2aCXAQpJ0AeKtEhFW9EPUWPwNjRcILcoJa4gAcmJAQpUuz3usGc39Mny7+/ZwPM+Xv0GZckeesld51AHO4FKyrO6nXLuQElCjf4FDh79Xngx51prxnnYwG/YInh6uhYvaLb53QBBoMfVc/sGrWvH5idNWAfIxfgG/DvNHGPzqJ7jYbdYhQkaqb6QWunkapof1lAoWDah3VVQZ+DjXrNWH8BUdDUNhs2Og6gXrqSfBoQQ9tnLtYD2DefU514exwMsgcsd3BQlHjUC/yHlV+JD8LvL+gZw90+2f0aQrI7JR8XT+aWgk8PKLK2km+8ZEOSFzBnzn/yA5+RRaI=:FFF3
^FO736,0^GFA,01152,01152,00012,:Z64:
eJxjYBgJQOJPnb18H4RtAWL3Q9gVYHYDmP0BRDAfALMfgAhGJDYU4GUjq4eyGYhgj9o1+O0SABHQtAFMMMcff2xAsD9AlMojsUcBsQAAactGFg==:BFD7
^FT39,109^A0N,25,79^FB765,1,0^FH\^FD{{produto_descricao}}^FS
^BY2,3,78^FT382,216^BCN,,Y,N
^FD>:{{codigo_barra}}^FS
^FT150,52^A0N,35,33^FB271,1,0^FH\^FDEtiqueta de Produto^FS
^FT760,42^A0N,17,16^FB94,1,0^FH\^FD{{empresa}}^FS
^FT760,63^A0N,17,16^FB65,1,0^FH\^FD{{filial}}^FS
^FT82,190^A0N,17,16^FB94,1,0^FH\^FD{{empresa}}^FS
^LRY^FO16,7^GB801,0,64^FS^LRN
^XZ`;

      const response = await apiClient.post("/setup-label/label/", {
        ...form,
        estrutura: form.estrutura || estruturaPadrao,
      });

      if (response?.status === 201 || response?.success) {
        addNotification("success", "Sucesso", "✅ Etiqueta cadastrada com sucesso!");
        setForm({
          empresa: empresaSelecionada || "",
          filial: filialSelecionada || "",
          funcao: "",
          estrutura: "",
        });
      } else {
        addNotification('danger', 'Erro', `❌ Erro ao cadastrar etiqueta: ${response?.data?.message || "Verifique os dados."}`);
      }
    } catch (error) {
      console.error("Erro ao cadastrar etiqueta:", error);
      addNotification('danger', 'Erro', '❌ Erro ao cadastrar etiqueta. Verifique o console para mais detalhes.');
    }
  };

  return (
    <div
      style={{
        display: "flex", // Define o container como flexível
        flexDirection: "row-reverse", // Posiciona o formulário no lado direito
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
            fontSize: "1.7rem",
            fontWeight: "bold",
            color: "#000",
            letterSpacing: "1px",
            textAlign: "center",
            textShadow: "0 2px 8px #1976d222",
          }}
        >
          Cadastro de Etiqueta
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
              }}
            />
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
              }}
            />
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
            <div>
              <label style={{ fontWeight: 500, marginBottom: 4, display: "block" }}>Estrutura</label>
              <textarea
                name="estrutura"
                value={form.estrutura}
                onChange={handleChange}
                rows={6}
                style={{
                  width: "100%",
                  padding: "0.4rem 0.7rem",
                  borderRadius: "6px",
                  border: "1px solid #b0bec5",
                  fontSize: "1rem",
                  fontFamily: "monospace",
                }}
              />
            </div>
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "1rem", marginTop: 24 }}>
            <BotaoPadrao
              label="Cancelar"
              onClick={() =>
                setForm({
                  empresa: empresaSelecionada || "",
                  filial: filialSelecionada || "",
                  funcao: "",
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
              onClick={undefined}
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

      {/* Espaço para outro conteúdo ou relatório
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
            fontSize: "1.7rem",
            fontWeight: "bold",
            color: "#000",
            letterSpacing: "1px",
            textAlign: "center",
            textShadow: "0 2px 8px #1976d222",
          }}
        >
          Relatório ou Conteúdo
        </h2> </div>*/}
        
        {/* Adicione aqui o conteúdo ou tabela */}
     
    </div>
  );
}
