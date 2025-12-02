'use client';
import React, { useState } from "react";
import FormCad, { Field } from "@/components/Form/FormCad";
import BotaoPadrao from "@/components/Button/BotaoPadrao";
import InputForm from "@/components/Form/InputForm";
import SelectModal from "@/components/GetApi/ModalGet";
import { useUserContext } from '@/contexts/UserContext';
import { useEffect } from "react";
import { addNotification } from '@/components/Notificacao/notification';
import TabelaGenerica, { Coluna } from '@/components/TabelaGenerica/TabelaGenerica';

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

export default function CadPicking() {
  const [form, setForm] = useState({
    empresa: "",
    filial: "",
    armazem: "",
    codigo: "",
    fixo: false, // Alterado para false para evitar que o campo "produto" apareça inicialmente
    capacidade_max: "",
    capacidade_min: "",
    ativo: true,
    tipo_bloqueio: "",
    rua: "",
    bloco: "",
    nivel: "",
    produto: "",
  });

  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [showModalArmazem, setShowModalArmazem] = useState(false);
  const [showModalTipo, setShowModalTipo] = useState(false);
  const [showModalBloqueio, setShowModalBloqueio] = useState(false);
  const [showModalRua, setShowModalRua] = useState(false);
  const [showModalBloco, setShowModalBloco] = useState(false);
  const [showModalNivel, setShowModalNivel] = useState(false);

  const [dadosRelatorio, setDadosRelatorio] = useState<any[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    }));
  }, [empresaSelecionada, filialSelecionada]);
  
  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validação obrigatória para todos os campos
    if (
      !form.empresa ||
      !form.filial ||
      !form.armazem ||
      !form.codigo ||
      !form.capacidade_max ||
      !form.capacidade_min ||
      !form.tipo_bloqueio ||
      !form.rua ||
      !form.bloco ||
      !form.nivel ||
      (form.fixo === true && !form.produto)
    ) {
        addNotification('warning', 'Campos obrigatórios', 'Todos os campos são obrigatórios!');
      return;
    }

    try {
      const token = localStorage.getItem("accessToken");

      if (!token) {
        addNotification('warning', 'Usuário não autenticado', 'Faça login novamente.');
        return;
      }

      //const payload = { ...form, ativo: true };//campo ativo sempre
      console.log("Enviando dados:", form);

      const response = await fetch("http://209.97.151.222:8003/api/v1/picking/", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(form), // Envia o form diretamente como payload
      });

      if (response.ok) {
         addNotification('success', 'Sucesso', 'Picking cadastrado com sucesso!');
				const formimpressao = {
					empresa: empresaSelecionada,
					filial: filialSelecionada,
					armazem: form.armazem,
					picking: 'PCKG' + form.rua + form.bloco + form.nivel + form.codigo,
				};
        console.log('passou aqui')
				const impressao = await fetch("http://209.97.151.222:8003/api/v1/setup-printer/printing/picking/", {
				method: "POST",
				headers: {
					"Content-Type": "application/json",
					Authorization: `Bearer ${token}`,
				},
				body: JSON.stringify(formimpressao),
			});
				if (impressao.ok) {
					addNotification('success', 'Sucesso', 'Impressão solicitada com sucesso!');
				}
        setForm({
          empresa: empresaSelecionada,
          filial: filialSelecionada,
          armazem: "",
          codigo: "",
          fixo: false, // Garantir que o valor volte para false ao cancelar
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
        addNotification('warning', 'Erro ao cadastrar Picking', errorData.message || "Verifique os dados.");
      }
    } catch (error) {
      console.error("Erro ao enviar os dados:", error);
      addNotification('warning', 'Erro ao enviar os dados', 'Verifique o console para mais detalhes.');
    }
  };

  const handleOpenModalEmpresa = () => {
    setShowModalEmpresa(true);
  };

  const handleOpenModalFilial = () => {
    if (!form.empresa) {
      addNotification('warning', 'Selecione primeiro uma empresa!', '');
      return;
    }
    setShowModalFilial(true);
  };

  // Definir as colunas do relatório
  const colunasRelatorio = [
    { chave: 'empresa_codigo', titulo: 'Empresa' },
    { chave: 'filial_codigo', titulo: 'Filial' },
    { chave: 'armazem_codigo', titulo: 'Armazém' },
    { chave: 'codigo', titulo: 'Código' },
    { chave: 'capacidade_max', titulo: 'Capacidade Máxima' },
    { chave: 'capacidade_min', titulo: 'Capacidade Mínima' },
    { chave: 'ativo', titulo: 'Ativo', render: (valor: boolean) => (valor ? 'Sim' : 'Não') },
    { chave: 'tipo_bloqueio_codigo', titulo: 'Tipo de Bloqueio' },
    { chave: 'rua_codigo', titulo: 'Rua' },
    { chave: 'bloco_codigo', titulo: 'Bloco' },
    { chave: 'nivel_codigo', titulo: 'Nível' },
  ];

  // Função para carregar os dados do relatório
  const carregarRelatorio = async () => {
    try {
      const query = new URLSearchParams();
      if (form.empresa) query.append('empresa', form.empresa);
      if (form.filial) query.append('filial', form.filial);

      const resultado = await fetch(
        `http://209.97.151.222:8003/api/v1/picking/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}`,
        {
          headers: {
            Authorization: `Bearer ${localStorage.getItem('accessToken')}`,
          },
        }
      );

      if (resultado.ok) {
        const data = await resultado.json();
        setDadosRelatorio(data.results || []);
      } else {
        addNotification('warning', 'Atenção', 'Nenhum dado encontrado para o relatório.');
      }
    } catch (error) {
      console.error('Erro ao carregar relatório:', error);
      addNotification('danger', 'Erro', 'Erro ao carregar relatório de Picking.');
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
    {
      name: "capacidade_max",
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Capacidade Máxima</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.capacidade_max,
      onChange: handleChange,
      maxLength: 16,
    },
    {
      name: "capacidade_min",
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Capacidade Mínima</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.capacidade_min,
      onChange: handleChange,
      maxLength: 16,
    },
    {
      name: "codigo",
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Código</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.codigo,
      onChange: handleChange,
      maxLength: 3,
    },
  ];

  return (
    <>
      <FormCad fields={fields} onSubmit={handleSubmit} titulo="Cadastro de Picking" caminho="Estoque > picking">
        {/* Campo Armazém */}
        <InputForm
          label={
            <>
              <span style={{ fontWeight: 'bold', color: '#000' }}>Armazém</span>{' '}
              <span style={{ color: 'red' }}>*</span>
            </>
          }
          name="armazem"
          value={form.armazem}
          onChange={handleChange}
          maxLength={16}
          onSearch={() => setShowModalArmazem(true)} placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined}        />
        {showModalArmazem && (
          <SelectModal
            title="Selecionar Armazém"
            url={`http://209.97.151.222:8003/api/v1/armazem/?empresa=${form.empresa}&filial=${form.filial}`}
            displayField={(item) => `${(item as { codigo: string; descricao: string }).codigo} - ${(item as { codigo: string; descricao: string }).descricao}`}
            onSelect={(armazem: { codigo: string; descricao: string }) => {
              setForm((prev) => ({ ...prev, armazem: armazem.codigo }));
              setShowModalArmazem(false);
            }}
            onClose={() => setShowModalArmazem(false)}
          />
        )}

        {/* Campo Tipo Bloqueio */}
        <InputForm
          label={
            <>
              <span style={{ fontWeight: 'bold', color: '#000' }}>Tipo</span>{' '}
              <span style={{ color: 'red' }}>*</span>
            </>
          }
          name="tipo_bloqueio"
          value={form.tipo_bloqueio}
          onChange={handleChange}
          maxLength={16}
          onSearch={() => setShowModalTipo(true)} placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined}        />
        {showModalTipo && (
          <SelectModal
            title="Selecionar Tipo"
            url={`http://209.97.151.222:8003/api/v1/endereco-tipo/?empresa=${form.empresa}&filial=${form.filial}`}
            displayField={(item: any) => `${item.codigo} - ${item.descricao}`}
            onSelect={(tipo: any) => {
              setForm((prev) => ({ ...prev, tipo_bloqueio: tipo.codigo }));
              setShowModalTipo(false);
            }}
            onClose={() => setShowModalTipo(false)}
          />
        )}

        {/* Campo Rua */}
        <InputForm
          label={
            <>
              <span style={{ fontWeight: 'bold', color: '#000' }}>Rua</span>{' '}
              <span style={{ color: 'red' }}>*</span>
            </>
          }
          name="rua"
          value={form.rua}
          onChange={handleChange}
          maxLength={16}
          onSearch={() => setShowModalRua(true)} placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined}        />
        {showModalRua && (
          <SelectModal
            title="Selecionar Rua"
            url={`http://209.97.151.222:8003/api/v1/endereco-rua/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}`}
            displayField={(item) => `${(item as { codigo: string; descricao: string }).codigo} - ${(item as { codigo: string; descricao: string }).descricao}`}
            onSelect={(rua) => {
              setForm((prev) => ({ ...prev, rua: rua.codigo }));
              setShowModalRua(false);
            }}
            onClose={() => setShowModalRua(false)}
          />
        )}

        {/* Campo Bloco */}
        <InputForm
          label={
            <>
              <span style={{ fontWeight: 'bold', color: '#000' }}>Bloco</span>{' '}
              <span style={{ color: 'red' }}>*</span>
            </>
          }
          name="bloco"
          value={form.bloco}
          onChange={handleChange}
          maxLength={16}
          onSearch={() => setShowModalBloco(true)} placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined}        />
        {showModalBloco && (
          <SelectModal
            title="Selecionar Bloco"
            url={`http://209.97.151.222:8003/api/v1/endereco-bloco/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}&rua=${form.rua}`}
            displayField={(item) => `${(item as { codigo: string; descricao: string }).codigo} - ${(item as { codigo: string; descricao: string }).descricao}`}
            onSelect={(bloco: { codigo: string; descricao: string }) => {
              setForm((prev) => ({ ...prev, bloco: bloco.codigo }));
              setShowModalBloco(false);
            }}
            onClose={() => setShowModalBloco(false)}
          />
        )}

        {/* Campo Nível */}
        <InputForm
          label={
            <>
              <span style={{ fontWeight: 'bold', color: '#000' }}>Nível</span>{' '}
              <span style={{ color: 'red' }}>*</span>
            </>
          }
          name="nivel"
          value={form.nivel}
          onChange={handleChange}
          maxLength={16}
          onSearch={() => setShowModalNivel(true)} placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined}        />
        {showModalNivel && (
          <SelectModal
            title="Selecionar Nível"
            url={`http://209.97.151.222:8003/api/v1/endereco-nivel/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}&rua=${form.rua}&bloco=${form.bloco}`}
            displayField={(item) => `${(item as { codigo: string; descricao: string }).codigo} - ${(item as { codigo: string; descricao: string }).descricao}`}
            onSelect={(nivel: { codigo: string; descricao: string }) => {
              setForm((prev) => ({ ...prev, nivel: nivel.codigo }));
              setShowModalNivel(false);
            }}
            onClose={() => setShowModalNivel(false)}
          />
        )}

        {/* Campo Fixo */}
        <div style={{ display: "flex", gap: "1rem", justifyContent: "flex-start", marginTop: "1rem" }}>
          <InputForm
            label="Fixo"
            name="fixo"
            value={form.fixo}
            onChange={handleChange}
            type="checkbox" placeholder={undefined} flex={undefined} maxLength={undefined} style={undefined} estiloColunas={undefined} onSearch={undefined}          />
        </div>
        {/* Campo Produto, exibido apenas quando fixo está marcado */}
        {form.fixo && (
          <div style={{ marginTop: "1rem" }}>
            <InputForm
              label={<span>Produto<span style={{ color: 'red' }}>*</span></span>}
              name="produto"
              value={form.produto}
              onChange={handleChange}
              maxLength={20} placeholder={undefined} flex={undefined} style={undefined} estiloColunas={undefined} onSearch={undefined}            />
          </div>
        )}
        {/* Botões */}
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
                fixo: false,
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
      {/* SelectModal para Empresa */}
      {showModalEmpresa && (
        <SelectModal
          title="Selecionar Empresa"
          url="http://209.97.151.222:8003/api/v1/empresa/"
          displayField={(item: any) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(empresa: any) => {
            setForm({ ...form, empresa: empresa.codigo, filial: "" });
            setShowModalEmpresa(false);
          }}
          onClose={() => setShowModalEmpresa(false)}
        />
      )}
      {/* SelectModal para Filial */}
      {showModalFilial && (
        <SelectModal
          title="Selecionar Filial"
          url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${form.empresa}`}
          displayField={(item: any) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(filial: any) => {
            setForm({ ...form, filial: filial.codigo });
            setShowModalFilial(false);
          }}
          onClose={() => setShowModalFilial(false)}
        />
      )}

      {/* Botão de consulta */}
      <div style={{ marginTop: '1rem' }}>
          <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
            <InputForm
              label="Armazém"
              name="armazem"
              value={form.armazem}
              onChange={handleChange}
              maxLength={5}
              placeholder="Digite o armazém"
              flex={undefined}
              style={{ minWidth: '200px' }}
              estiloColunas={undefined}
              onSearch={undefined}
            />
            <BotaoPadrao
              label="Filtrar"
              onClick={carregarRelatorio}
              tipo="verde"
            />
        </div>
      </div>

      {/* Relatório de Picking */}
      <div style={{ marginTop: '1rem' }}>
        <h2 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>Relatório de Picking</h2>
        <TabelaGenerica
          colunas={colunasRelatorio}
          dados={dadosRelatorio.length > 0 ? dadosRelatorio : [Object.fromEntries(colunasRelatorio.map(col => [col.chave, '']))]}
          desativarEdicao={true}
          desativarExclusao={true}
          apiEndpoint={''}
          onEditar={() => {}}
          onDeletar={() => {}}
        />
      </div>
    </>
  );
}