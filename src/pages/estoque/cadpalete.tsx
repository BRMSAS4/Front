'use client';
import { useState } from 'react';
import { useUserContext } from '@/contexts/UserContext';;
import FormCad, { Field } from "@/components/Form/FormCad";
import { addNotification } from '@/components/Notificacao/notification';
import { apiClient } from '@/services/api/apiClient';

import BotaoPadrao from '@/components/Button/BotaoPadrao';
import InputForm from '@/components/Form/InputForm'
import SelectModal from '@/components/GetApi/ModalGet';

interface Empresa { id: number; codigo: string; nome_fantasia: string; }
interface Filial { id: number; codigo: string; nome_fantasia: string; }

export default function CadPalete() {
  const { empresaSelecionada, filialSelecionada } = useUserContext();
  const [form, setForm] = useState({
    empresa: empresaSelecionada || '',
    filial: filialSelecionada || '',
  });

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

  // Controle de modais do filtro
  const [showModalEmpresaFiltro, setShowModalEmpresaFiltro] = useState(false);
  const [showModalFilialFiltro, setShowModalFilialFiltro] = useState(false);

  // Filtro para consulta do relatório
  const [filtro, setFiltro] = useState({
    empresa: form.empresa,
    filial: form.filial,
  });

  const [dadosRelatorio, setDadosRelatorio] = useState<any[]>([]);
  const [carregandoRelatorio, setCarregandoRelatorio] = useState(false);

  const consultarRelatorio = async () => {
    setCarregandoRelatorio(true);
    try {
      const url = `/pallet-separacao/?empresa=${form.empresa}&filial=${form.filial}`;
      const response = await apiClient.get(url);
      setDadosRelatorio(response?.data?.results || []);
    } catch {
      setDadosRelatorio([]);
      addNotification('warning', 'Erro ao consultar relatório.', 'Verifique os filtros e tente novamente.');
    }
    setCarregandoRelatorio(false);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm(prev => ({
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    }));
  };

  const handleFiltroChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFiltro(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleOpenModalEmpresa = () => setShowModalEmpresa(true);
  const handleOpenModalFilial = () => {
    if (!form.empresa) {
      addNotification('warning', 'Selecione primeiro uma empresa!', '');
      return;
    }
    setShowModalFilial(true);
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        alert('Usuário não autenticado.');
        return;
      }
      const response = await apiClient.post('/pallet-separacao/', form);
      if (response?.success) {
        addNotification('success', 'Palete cadastrado com sucesso!', '');
        const numeroPalete = response.data?.numero;
        const impressaopalet = await apiClient.post('/setup-printer/printing/pallet_separacao/', {
          "empresa": form.empresa,
          "filial": form.filial,
          "numero": numeroPalete,
          "qtd": 1
        });
        addNotification('info', 'Resposta da impressão do palete', String(impressaopalet));
        setForm({ empresa: empresaSelecionada, filial: filialSelecionada });
      } else {
        const errorData = response?.data || {};
        addNotification('warning', 'Erro ao cadastrar palete', errorData.message || 'Verifique os dados.');
      }
    } catch (error) {
      addNotification('warning', 'Erro ao enviar os dados', 'Verifique o console para mais detalhes.');
    }
  };

  const fields: Field[] = [
    {
      name: "empresa",
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Empresa</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.empresa,
      onChange: handleChange,
      maxLength: 2,
      onSearch: handleOpenModalEmpresa,
      onClick: handleOpenModalEmpresa,
    },
    {
      name: "filial",
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Filial</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.filial,
      onChange: handleChange,
      maxLength: 4,
      onSearch: handleOpenModalFilial,
      onClick: handleOpenModalFilial,
    },
  ];

  return (
    <>
      <FormCad
        fields={fields}
        onSubmit={handleSubmit}
        titulo="Cadastro de Palete"
        caminho="Estoque > Palete"
      >
        <div className="d-flex justify-content-end">
          <BotaoPadrao
            label="Salvar"
            type="submit"
            style={{
              minWidth: '90px',
              height: '32px',
              fontSize: '0.95rem',
              padding: '0 12px',
              borderRadius: '6px'
            }}
          />
        </div>
      </FormCad>
      {/* Modal para selecionar empresa do cadastro */}
      {showModalEmpresa && !showModalEmpresaFiltro && (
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
      {/* Modal para selecionar filial do cadastro */}
      {showModalFilial && !showModalFilialFiltro && (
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
      {/* Filtro de consulta para o relatório */}
      <div style={{ marginTop: "2rem", marginBottom: "1rem", display: "flex", gap: "1rem", alignItems: "center" }}>
        <BotaoPadrao
          label="Filtrar"
          type="button"
          onClick={consultarRelatorio}
          tipo='verde'
        />
      </div>
      {/* Relatório abaixo do cadastro sem usar TabelaGenerica */}
      <div style={{ marginTop: "0.5rem", overflowX: "auto" }}>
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
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Número</th>
              <th style={{ padding: "0.8rem", borderBottom: "1px solid #ddd" }}>Ativo</th>
              {/* Adicione outras colunas conforme necessário */}
            </tr>
          </thead>
          <tbody>
            {dadosRelatorio.length > 0 ? (
              dadosRelatorio.map((item, index) => (
                <tr key={index} style={{ borderBottom: "1px solid #ddd" }}>
                  <td style={{ padding: "0.8rem" }}>{item.empresa}</td>
                  <td style={{ padding: "0.8rem" }}>{item.filial}</td>
                  <td style={{ padding: "0.8rem" }}>{item.numero}</td>
                  <td style={{ padding: "0.8rem" }}>{item.ativo ? "Sim" : "Não"}</td>
                  {/* Adicione outras colunas conforme necessário */}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={4} style={{ padding: "0.8rem", textAlign: "center" }}>
                  Nenhum dado encontrado.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
