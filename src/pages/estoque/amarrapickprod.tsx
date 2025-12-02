'use client';
import React, { useState } from "react";
import FormCad, { Field } from "@/components/Form/FormCad";
import BotaoPadrao from "@/components/Button/BotaoPadrao";
import InputForm from "@/components/Form/InputForm";
import SelectModal from "@/components/GetApi/ModalGet";
import { useUserContext } from '@/contexts/UserContext';
import { addNotification } from '@/components/Notificacao/notification';
import { apiClient } from '@/services/api/apiClient';
import TabelaGenerica, { Coluna } from "@/components/TabelaGenerica/TabelaGenerica";

export default function AmarraPickProd() {
  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [form, setForm] = useState({
    empresa: empresaSelecionada || "",
    filial: filialSelecionada || "",
    armazem: "",
    picking: "",
    produto: "",
  });

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [showModalArmazem, setShowModalArmazem] = useState(false);
  const [showModalProduto, setShowModalProduto] = useState(false);
  const [dadosRelatorio, setDadosRelatorio] = useState<any[]>([]);
  const [offset, setOffset] = useState(0);
  const [totalPaginas, setTotalPaginas] = useState(1);
  const [loading, setLoading] = useState(false); // Estado para controlar o carregamento
  const itensPorPagina = 20;

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // Validação obrigatória para todos os campos
    if (!form.empresa || !form.filial || !form.armazem || !form.picking || !form.produto) {
      addNotification('warning', 'Campos obrigatórios', 'Todos os campos são obrigatórios!');
      return;
    }

    try {
      const endpoint = `/picking/${form.picking}/vincular/`;
      const payload = {
        empresa: form.empresa,
        filial: form.filial,
        armazem: form.armazem,
        produto: form.produto,
      };
      //('Payload enviado:', payload); // Log para verificar o payload enviado
      const response = await apiClient.post(endpoint, payload);
      //(payload);
      //(endpoint);
      if (response.success) {
        addNotification('success', 'Sucesso', 'Amarração realizada com sucesso!');
        setForm((prev) => ({
          ...prev,
          picking: "",
          produto: "",
        }));
      } else {
        addNotification('danger', 'Erro', `Erro ao realizar amarração: ${response.error}`);
      }
    } catch (error) {
      console.error("Erro ao realizar amarração:", error);
      addNotification('danger', 'Erro', 'Erro ao realizar amarração. Verifique o console para mais detalhes.');
    }
  };

  // Função para carregar os dados do relatório
  const carregarRelatorio = async () => {
    setLoading(true); // Indica que o carregamento começou

    try {
      const query = new URLSearchParams();
      if (form.empresa) query.append('empresa', form.empresa);
      if (form.filial) query.append('filial', form.filial);
      if (form.armazem) query.append('armazem', form.armazem);
      query.append('limit', itensPorPagina.toString());
      query.append('offset', offset.toString());

      //('Query enviada:', query.toString()); // Log para verificar a query enviada

      const resultado = await apiClient.get(`/picking/vinculos/?${query.toString()}`);
      //('Resposta recebida:', resultado); // Log para verificar a resposta da API

      if (resultado.success && resultado.data.results) {
        setDadosRelatorio(resultado.data.results || []);
        setTotalPaginas(Math.ceil(resultado.data.count / itensPorPagina));
      } else {
        setDadosRelatorio([]);
        addNotification('warning', 'Atenção', 'Nenhum dado encontrado para o relatório.');
      }
    } catch (error) {
      console.error('Erro ao carregar relatório:', error);
      addNotification('danger', 'Erro', 'Erro ao carregar relatório de amarrações.');
    } finally {
      setLoading(false); // Finaliza o carregamento
    }
  };

  // Definir as colunas do relatório
  const colunasRelatorio: Coluna[] = [
    { chave: 'empresa', titulo: 'Empresa' },
    { chave: 'filial', titulo: 'Filial' },
    { chave: 'armazem', titulo: 'Armazém' },
    { chave: 'picking', titulo: 'Picking' },
    { chave: 'produto', titulo: 'Produto' },
    { chave: 'descricao_produto', titulo: 'Descrição do Produto' },
  ];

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
      onSearch: () => setShowModalEmpresa(true),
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
      onSearch: () => {
        if (!form.empresa) {
          addNotification('warning', 'Atenção', 'Selecione primeiro uma empresa!');
          return;
        }
        setShowModalFilial(true);
      },
    },
    {
      name: "armazem",
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Armazém</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.armazem,
      onChange: handleChange,
      maxLength: 16,
      onSearch: () => setShowModalArmazem(true),
    },
    {
      name: "picking",
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Picking</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.picking,
      onChange: handleChange,
      maxLength: 20,
    },
    {
      name: "produto",
      label: (
        <>
          <span style={{ fontWeight: 'bold', color: '#000' }}>Produto</span>{' '}
          <span style={{ color: 'red' }}>*</span>
        </>
      ),
      value: form.produto,
      onChange: handleChange,
      maxLength: 20,
      onSearch: () => {
        if (!form.empresa || !form.filial || !form.armazem) {
          addNotification('warning', 'Atenção', 'Preencha Empresa, Filial e Armazém antes de selecionar o produto!');
          return;
        }
        setShowModalProduto(true);
      },
    },
  ];

  return (
    <>
      <FormCad fields={fields} onSubmit={handleSubmit} titulo="Amarração de Picking com Produto" caminho="Estoque > Amarração Picking">
        <div style={{ display: "flex", gap: "1rem", justifyContent: "flex-end", marginTop: "1rem" }}>
          <BotaoPadrao label="Salvar" type="submit" tipo="verde" onClick={undefined} />
        </div>
      </FormCad>
      {loading && (
          <div className="d-flex justify-content-center" style={{ marginTop: '1rem' }}>
            <div className="spinner-border" role="status">
              <span className="sr-only">Loading...</span>
            </div>
          </div>
      )}
      {/* Botão de consulta para o relatório */}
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
            onClick={() => {
              //('Iniciando carregamento do relatório...'); // Log para verificar o clique no botão
              carregarRelatorio();
            }}
          />
        </div>
      </div>

      {/* Relatório de Amarrações */}
      <div style={{ marginTop: '1rem' }}>
        <h2 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>Relatório de Amarrações</h2>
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
      {/* Navegação de páginas */}
      {totalPaginas > 1 && (
        <nav aria-label="Page navigation example" style={{ marginTop: '2rem', display: 'flex', justifyContent: 'center' }}>
          <ul className="pagination">
            <li className={`page-item${offset === 0 ? ' disabled' : ''}`}>
              <button
                className="page-link"
                type="button"
                disabled={offset === 0}
                onClick={() => {
                  setOffset((prev) => Math.max(prev - itensPorPagina, 0));
                  carregarRelatorio();
                }}
              >
                Previous
              </button>
            </li>
            {Array.from({ length: Math.min(5, totalPaginas) }, (_, i) => {
              const startPage = Math.max(1, Math.ceil(offset / itensPorPagina) - 2); // Define o início do intervalo
              const page = startPage + i;
              if (page > totalPaginas) return null; // Não exibe páginas além do total
              return (
                <li key={page} className={`page-item${offset / itensPorPagina + 1 === page ? ' active' : ''}`}>
                  <button
                    className="page-link"
                    type="button"
                    onClick={() => {
                      setOffset((page - 1) * itensPorPagina);
                      carregarRelatorio();
                    }}
                  >
                    {page}
                  </button>
                </li>
              );
            })}
            <li className={`page-item${offset / itensPorPagina + 1 === totalPaginas ? ' disabled' : ''}`}>
              <button
                className="page-link"
                type="button"
                disabled={offset / itensPorPagina + 1 === totalPaginas}
                onClick={() => {
                  setOffset((prev) => prev + itensPorPagina);
                  carregarRelatorio();
                }}
              >
                Next
              </button>
            </li>
          </ul>
        </nav>
      )}
      {/* Modais */}
      {showModalEmpresa && (
        <SelectModal
          title="Selecionar Empresa"
          url="http://209.97.151.222:8003/api/v1/empresa/"
          displayField={(item) => `${(item as { codigo: string; nome_fantasia: string }).codigo} - ${(item as { codigo: string; nome_fantasia: string }).nome_fantasia}`}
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
          displayField={(item) => `${(item as { codigo: string; nome_fantasia: string }).codigo} - ${(item as { codigo: string; nome_fantasia: string }).nome_fantasia}`}
          onSelect={(filial: { codigo: string }) => {
            setForm((prev) => ({ ...prev, filial: filial.codigo }));
            setShowModalFilial(false);
          }}
          onClose={() => setShowModalFilial(false)}
        />
      )}
      {showModalArmazem && (
        <SelectModal
          title="Selecionar Armazém"
          url={`http://209.97.151.222:8003/api/v1/armazem/?empresa=${form.empresa}&filial=${form.filial}`}
          displayField={(item) => `${(item as { codigo: string; descricao: string }).codigo} - ${(item as { codigo: string; descricao: string }).descricao}`}
          onSelect={(armazem: { codigo: string }) => {
            setForm((prev) => ({ ...prev, armazem: armazem.codigo }));
            setShowModalArmazem(false);
          }}
          onClose={() => setShowModalArmazem(false)}
        />
      )}
      {showModalProduto && (
        <SelectModal
          title="Selecionar Produto"
          url={`http://209.97.151.222:8003/api/v1/produto/?empresa=${form.empresa}&filial=${form.filial}&armazem=${form.armazem}`}
          displayField={(item) => `${(item as { codigo: string; descricao: string }).codigo} - ${(item as { codigo: string; descricao: string }).descricao}`}
          onSelect={(produto: { codigo: string }) => {
            setForm((prev) => ({ ...prev, produto: produto.codigo }));
            setShowModalProduto(false);
          }}
          onClose={() => setShowModalProduto(false)}
        />
      )}
    </>
  );
}
