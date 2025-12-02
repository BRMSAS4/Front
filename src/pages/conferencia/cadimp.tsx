import React, { useState } from "react";
import { apiClient } from '@/services/api/apiClient';
import { useUserContext } from "@/contexts/UserContext";
import { addNotification } from '@/components/Notificacao/notification';

import InputForm from "@/components/Form/InputForm";
import BotaoPadrao from "@/components/Button/BotaoPadrao";
import axios from 'axios';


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
  const [etiquetaUrl, setEtiquetaUrl] = useState<string | null>(null);

  // Filtro para consulta do relatório
  const [filtro, setFiltro] = useState({
    empresa: form.empresa,
    filial: form.filial,
  });
  const [dadosRelatorio, setDadosRelatorio] = useState<any[]>([]);
  const [carregandoRelatorio, setCarregandoRelatorio] = useState(false);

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

      const response = await apiClient.post("/setup-printer/printer/", form);

      if (response?.success || response?.status === 200) {
        addNotification('success', 'Sucesso', '✅ Impressora cadastrada com sucesso!');
        setForm({
          empresa: empresaSelecionada,
          filial: filialSelecionada,
          codigo: "",
          ip_local: "",
          ip_publico: "",
          porta: "",
        });
      } else {
        const errorData = response?.data || {};
        addNotification('danger', 'Erro', `❌ Erro ao cadastrar impressora: ${errorData.message || "Verifique os dados."}`);
      }
    } catch (error) {
      console.error("Erro ao enviar os dados:", error);
      addNotification('danger', 'Erro', '❌ Erro ao enviar os dados. Verifique o console para mais detalhes.');
    }
  }
  
  // Função para gerar a etiqueta 
  const handleGerarEtiqueta = async () => {
    const sufixo = form.codigo; // Campo 'codigo' tratado como sufixo

    const zpl = `^XA
~TA000~JSN^LT0^MNW^MTT^PON^PMN^LH0,0^JMA^PR6,6^MD15^LRN^CI0
^MMT
^PW801
^LL0646
^LS0
^FO0,0^GFA,69888,69888,00104,:Z64:
eJzsz0ENgDAUBcEmCEACUpBWpCEJAYRC8fD+adbAZNuId7avJe9c01nzzj2dLe8809nzzqh0eoFzFDr/VLbO4XA4HA6Hw+FwOBwOh8PhcDgcDofD4XA4HA6Hw+FwOBwOh8PhcDgcDofD4XA4HA6Hw+FwOBwOh8PhcDgcDofD4XA4HA6Hw+FwOBwOh8PhcDgcDofD4XA4HA6Hw+FwOBwOh8PhcDgcDofD4XBqnBcAAP//7M2BAAAAAICg/akXKYE8Ho/H4/F4PB6Px+PxeDwej8fj8Xg8Ho/H4/F4PB6Px+PxeDwej8fj8Xg8Ho/H4/F4PB6Px+PxeDwej8fj8Xg8Ho/H4/F4PB6Px+PxeDwej8fj8Xg8Ho/H4/F4PB6Px+PxeDwej8fj8Xg8Ho/H4/HUAAAA///t00EJACAQBVHBAEYympUNIIv8AoKHv4dlpsA7DQ4OzoeTkJxVzJkJTqvlhJzhd46c7ne2f1EiIiIioncXJOYYHg==:8DD6
^FO0,0^GFA,03200,03200,00020,:Z64:
eJztlc9q3DAQxkcVy/RUncpeCnqD9tpDsfMWPfY1evDWuuXWZ1LoC7iQBxDkkqMCCzHFsfppw9qSpQdowUNg4cvs/Ebzb4l22+1/sg8VrSklEWqaKTR+toWmfrlC03djBVtqHfWFNtKnIhVPeguWLv5tsJbYb7T2EjI3QN+/FFhq5wJ7CCEHg6lCyMF6oP7law5WhoIRObgnDiSmTPtB6pEoA8NDD+KUtUR6ao0cs5awg+dxypJRRj5S6x5STdPRi/D7KQU30XMWLgVPSPB4ljZtyQhPgE2/gtmLSeAptrcr1uKpM2ImYG3Z8xn0p3OCZcuO3pFbK3MibVDBTvgVPOJrraHP0uorGI1tUC2a2C6zgFBfYuOcNMss4J8IBXc24toSBBnjvFi1zoK2wrPFh6bFDxV1aNxHkJZ47OWgY++62OdrftI0MdRIS37Use3ocEaw9R0N03eEQrC10Pr2Ms5sk0lQP8nhwcokI81BOOylRskWTc4INl66t2gioCI+Dg2t1kjTvnqupvkQbmL3Ek3dKrTNynR4OWi8wWSbJGe0Y06xEYzcgL1JtPhO5TYnpifRD5u51+YNhjnfD77/Nm0XWMZlY5dpIoShOAjhz+uuZ+AhLlhu8bhs7wFiie3dUJX7gtzUBkvZDFwTPFXuWkNToem7UqvdU34eCq12n2t3vHbvq78Lbyvabrvt9q/YX13X3Uw=:8541
^FO672,0^GFA,02048,02048,00016,:Z64:
eJxjYBgFBAD7vMrnUISVjw54cPLZiOIz4OSPmj9q/qj5o+aPmk+J+fw2n89DEVb+iAIAT5EeAQ==:7569
^FO32,160^GFA,11776,11776,00092,:Z64:
eJztmU1u4zAMhWl4oaWO4JuMr9Ij9ACDxkdz4UWXc4TREbLUQrCG1I8jJWnNDswBjNEL4KTM45fUthSKAmhqampqampqajpG3uOh91M/wQuAdjF68TNob0Hhc5DyjrxTfMG0eHpLB7YBGLaogQEtW6L2K3TkLRIZlsCe1dxdAcY1BNFyhRG9OicO+P/1hFOebQkfj+HEvgixewE2nYrMTlG0WLxY/pY44kVS5FV8S8FWMuwLRiPb1YnqSSLbUrC1wZN4KNt2FuAn3vnzMAO9DokGLAYHCsfID9BTuJVygGGp2XQ5j2TjAxw5xkmEbTPbCLEveDgXuwtsvOE1P5HNxkuo3p0we5JhL3hihuPZdOuJsj9oPoRTsRWxfxl6+3g2/qF+4+HthGwsWmiuPZqtJdkTsSHM42JsK8ReZdg01JUTYoMw2ya2xjKjTqRK5JaIBQjD8pdsy7HU7GtiYzk6V4lYsboy0XEskd39A7Y5nk1n6nvfe+VYEvsqz7bSbM1K5LNNMS4f2e9znUjjj2F5wh4OZs/FPPjIXswu+5nlOftuQC+mHtBhTtq3JPZU/DYcyw7T05R+L4l9N4Eupp5AcyLDEtlzZuvD2Vt9IsrmJ36LTfWgBNvIsbca+Yzsxcqw8zpNgN1Js2ldfDI25F7BKdnjxGG/8C2R7fjsV74lsnMvzKVV4BeJbp/tKvYbsTWLve6z14qde4+Xx8aij4lbY9Hf90w/txRsrAgl2LnX+8DW++zPLQW7l2WPaaVSNM5T4tY4zx/PsER23hNgsMd99lix817GkFZvXyQO++xswUEEtz0YnWzFBkvqbhcbLJZteY0XJu4dbX3y28ZQimwbQ31emDIsTU1NTU1NTU1N/7P+AALkWx0=:ECC5
^FO608,288^GFA,01152,01152,00012,:Z64:
eJxjYKARkIGz5B8QZksg6cTNrmFkYnwA0XughrGN+QOCzf4DyuZhOMNuAVUPZLNJwNkVONgGRKhBNgdhfn0jzF4wG+oeEBvmzlEwCkYBHgAAQPoaqA==:F230
^FO672,256^GFA,01152,01152,00012,:Z64:
eJxjYBgFNATMz+dVPm/AwgYRD5AUJmCymdHZDDjYWPSOmjOEzTlv8/k8MpthGAMA2jgZSA==:2C52
^FO704,256^GFA,00512,00512,00004,:Z64:
eJxjYBjMoIaBgfl/AwM/EMsxNDBYAIXQsQ0QywExfwNQ7QMg4wcQ24EEgJgdKMh4ACs2AMrZ/2dgkP9DZz8NLgAAR0MQcQ==:EAEB
^FT154,104^A0N,75,60^FB472,1,0^FH\^FDEtiqueta de Picking^FS
^FT778,106^A0B,22,33^FB76,1,0^FH\^FD{{Tipo}}^FS
^FT723,107^A0B,19,31^FB30,1,0^FH\^FD{{empresa}}^FS
^FT749,107^A0B,19,31^FB62,1,0^FH\^FD{{filial}}^FS
^FT687,638^BQN,2,4
^FH\^FDLA,{{codigo}}^FS
^BY4,3,211^FT38,545^BCN,,Y,N
^FD>:PCKG>{{codigo_barra}}^FS
^LRY^FO11,12^GB777,0,128^FS^LRN
^XZ`;

    const url = "http://api.labelary.com/v1/printers/8dpmm/labels/4x6/0/";

    try {
      const response = await axios.post(url, zpl, {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
          Accept: "application/pdf" // Pode ser alterado para "image/png" se necessário
        },
        responseType: "blob" // Para receber o arquivo como blob
      });

      const blob = new Blob([response.data], { type: "application/pdf" }); // Alterar para "image/png" se necessário
      const urlEtiqueta = URL.createObjectURL(blob);
      setEtiquetaUrl(urlEtiqueta); // Armazena a URL da etiqueta para exibição
    } catch (error) {
      console.error("Erro ao gerar a etiqueta:", error);
      alert("Erro ao gerar a etiqueta. Verifique o console para mais detalhes.");
    }
  };

  const handleFiltroChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFiltro(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const consultarRelatorio = async () => {
    setCarregandoRelatorio(true);
    try {
      const url = `/setup-printer/printer/?empresa=${form.empresa}&filial=${form.filial}`;
      const response = await apiClient.get(url);
      setDadosRelatorio(response?.data?.results || []);
    } catch {
      setDadosRelatorio([]);
      alert('Erro ao consultar relatório.');
    }
    setCarregandoRelatorio(false);
  };

  return (
    <div
      style={{
        display: "flex", // Altera para flex para permitir layout lado a lado
        flexDirection: "row", // Define os itens lado a lado
        gap: "2rem",
        padding: "24px",
        borderRadius: "12px",
        background: "linear-gradient(90deg, #f5f7fa 0%, #c3cfe2 100%)",
        boxShadow: "0 2px 12px #0001",
        fontFamily: "Arial, sans-serif",
        maxWidth: "100%", // Ajusta para ocupar a largura total
      }}
    >
      {/* Formulário principal */}
      <div
        style={{
          flex: 1,
          background: "#fff",
          borderRadius: "8px",
          boxShadow: "0 2px 8px #0001",
          padding: "2rem",
        }}
      >
        <h2>Cadastro Impressora</h2>
        <form onSubmit={handleSubmit}>
          <div style={{ display: "flex", flexDirection: "column", gap: "0.7rem" }}>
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
                  <span style={{ fontWeight: 'bold', color: '#000' }}>Código</span>{' '}
                  <span style={{ color: 'red' }}>*</span>
                </>
              }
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
              }} placeholder={undefined} estiloColunas={undefined}            />
            <InputForm
              label={
                <>
                  <span style={{ fontWeight: 'bold', color: '#000' }}>IP Local</span>{' '}
                  <span style={{ color: 'red' }}>*</span>
                </>
              }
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
              }} placeholder={undefined} estiloColunas={undefined}            />
            <InputForm
              label={
                <>
                  <span style={{ fontWeight: 'bold', color: '#000' }}>IP Público</span>{' '}
                  <span style={{ color: 'red' }}>*</span>
                </>
              }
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
              }} placeholder={undefined} estiloColunas={undefined}            />
            <InputForm
              label={
                <>
                  <span style={{ fontWeight: 'bold', color: '#000' }}>Porta</span>{' '}
                  <span style={{ color: 'red' }}>*</span>
                </>
              }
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
              }} placeholder={undefined} estiloColunas={undefined}            />
          </div>
          <div
            style={{
              display: "flex",
              justifyContent: "flex-end",
              gap: "1rem",
              marginTop: 24,
            }}
          >
            <BotaoPadrao
              label="Cancelar"
              onClick={() =>
                setForm({
                  empresa: "",
                  filial: "",
                  codigo: "",
                  ip_local: "",
                  ip_publico: "",
                  porta: "",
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
      </div>

      {/* Relatório ao lado do cadastro */}
      <div
        style={{
          flex: 1,
          background: "#fff",
          borderRadius: "8px",
          boxShadow: "0 2px 8px #0001",
          padding: "1.5rem",
          overflowX: "auto",
        }}
      >
        <h2>Consulta impressoras:</h2>
        <div style={{
          background: "#fff",
          borderRadius: "8px",
          boxShadow: "0 2px 8px #0001",
          padding: "1.5rem",
          marginTop: "2rem",
          marginBottom: "1rem",
          display: "flex",
          gap: "1rem",
          alignItems: "center"
        }}>
          <InputForm
            label="Empresa"
            name="empresa"
            value={empresaSelecionada}
            onChange={handleFiltroChange}
            maxLength={2}
            style={{
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              border: '1px solid #b0bec5',
              fontSize: '1rem',
              width: 100
            }} placeholder={undefined} flex={undefined} estiloColunas={undefined} onSearch={undefined}          />
          <InputForm
            label="Filial"
            name="filial"
            value={filialSelecionada}
            onChange={handleFiltroChange}
            maxLength={4}
            style={{
              padding: '0.4rem 0.7rem',
              borderRadius: '6px',
              border: '1px solid #b0bec5',
              fontSize: '1rem',
              width: 100
            }} placeholder={undefined} flex={undefined} estiloColunas={undefined} onSearch={undefined}          />
          <BotaoPadrao
            label={carregandoRelatorio ? "Consultando..." : "Consultar"}
            type="button"
            onClick={consultarRelatorio}
            style={{
              minWidth: '110px',
              height: '32px',
              fontSize: '0.95rem',
              padding: '0 12px',
              borderRadius: '6px'
            }}
            disabled={carregandoRelatorio}
          />
          <BotaoPadrao
            label="Exportar Excel"
            type="button"
            tipo='verde'
            onClick={() => {
              if (dadosRelatorio.length === 0) {
                alert("Nenhum dado disponível para exportar.");
                return;
              }
              const dadosParaExportar = dadosRelatorio.map(item => ({
                Empresa: item.empresa,
                Filial: item.filial,
                Código: item.codigo,
                "IP Local": item.ip_local,
                "IP Público": item.ip_publico,
                Porta: item.porta,
                // Adicione outras colunas conforme necessário
              }));
              const XLSX = require("xlsx");
              const worksheet = XLSX.utils.json_to_sheet(dadosParaExportar);
              const workbook = XLSX.utils.book_new();
              XLSX.utils.book_append_sheet(workbook, worksheet, "Relatório de Impressoras");
              XLSX.writeFile(workbook, "Relatorio_Impressoras.xlsx");
            }}
            style={{
              minWidth: '110px',
              height: '32px',
              fontSize: '0.95rem',
              padding: '0 12px',
              borderRadius: '6px'
            }}
          />
        </div>
        <table
          style={{
            width: "100%",
            borderCollapse: "collapse",
            background: "#fff",
            borderRadius: "8px",
            boxShadow: "0 2px 8px #0001",
            overflow: "hidden",
          }}
        >
          <thead>
            <tr style={{ background: "#f5f5f5", textAlign: "left" }}>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Empresa</th>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Filial</th>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Código</th>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>IP Local</th>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>IP Público</th>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Porta</th>
              {/* Adicione outras colunas conforme necessário */}
            </tr>
          </thead>
          <tbody>
            {dadosRelatorio.length > 0 ? (
              dadosRelatorio.map((item, index) => (
                <tr key={index} style={{ borderBottom: "1px solid #ddd" }}>
                  <td style={{ padding: "0.8rem" }}>{item.empresa}</td>
                  <td style={{ padding: "0.8rem" }}>{item.filial}</td>
                  <td style={{ padding: "0.8rem" }}>{item.codigo}</td>
                  <td style={{ padding: "0.8rem" }}>{item.ip_local}</td>
                  <td style={{ padding: "0.8rem" }}>{item.ip_publico}</td>
                  <td style={{ padding: "0.8rem" }}>{item.porta}</td>
                  {/* Adicione outras colunas conforme necessário */}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={6} style={{ padding: "0.8rem", textAlign: "center" }}>
                  Nenhum dado encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}