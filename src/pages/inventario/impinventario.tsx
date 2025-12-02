'use client';
import React, { useState, ChangeEvent } from 'react';
import { useUserContext } from '@/contexts/UserContext';
import FormCad from '@/components/Form/FormCad';
import SelectModal from "@/components/GetApi/ModalGet";
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import { addNotification } from '@/components/Notificacao/notification';
import { apiClient } from '@/services/api/apiClient';
import UploadCSV from '@/components/UploadCSV/UploadCSV'; // Importa o componente UploadCSV
import * as XLSX from 'xlsx'; // Importa a biblioteca para manipulação de Excel

export default function ImportarInventario() {
  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [form, setForm] = useState<{
    arquivo: File | null;
    empresa: string;
    filial: string;
    armazem: string;
    tipo_bloqueio: string;
    criaEstoque: boolean;
  }>({
    arquivo: null,
    empresa: empresaSelecionada || '',
    filial: filialSelecionada || '',
    armazem: '',
    criaEstoque: false,
    tipo_bloqueio: '',
  });

  const [jsonResponse, setJsonResponse] = useState<any>(null); // Estado para armazenar o retorno do JSON
  const [showModal, setShowModal] = useState(false); // Estado para controlar a exibição do modal
  const [showModalEmpresa, setShowModalEmpresa] = useState(false); // Estado para controlar a exibição do modal de seleção de empresa
  const [showModalFilial, setShowModalFilial] = useState(false); // Estado para controlar a exibição do modal de seleção de filial
  const [showModalArmazem, setShowModalArmazem] = useState(false);
  const [showModalBloqueio, setShowModalBloqueio] = useState(false); // Estado para controlar o modal de tipo de bloqueio
  const [showModalTipoBloqueio, setShowModalTipoBloqueio] = useState(false); // Estado para controlar o modal de tipo de bloqueio
  const [progress, setProgress] = useState(0);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      if (e.target.files) {
        setForm((prev) => ({ ...prev, arquivo: e.target.files[0] }));
      }
    } else {
      console.warn('Nenhum arquivo selecionado ou input inválido.');
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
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
    if (!form.armazem) {
      addNotification('warning', 'Atenção', 'O campo Armazém é obrigatório.');
      return;
    }
    if (!form.tipo_bloqueio) {
      addNotification('warning', 'Atenção', 'O campo Tipo de Bloqueio é obrigatório.');
      return;
    }

    if (!form.arquivo) {
      addNotification('danger', 'Erro de Validação', 'O arquivo é obrigatório!');
      return;
    }

    setShowModal(true); // Exibe o modal para confirmação
  };

  const confirmSubmit = async () => {
    setShowModal(false);

    if (!form.arquivo) {
      addNotification('danger', 'Erro', 'Nenhum arquivo foi selecionado.');
      return;
    }

    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        addNotification('danger', 'Erro de Autenticação', 'Usuário não autenticado.');
        return;
      }

      // ⚙️ Cria o FormData com os campos corretos
      const formData = new FormData();
      formData.append('arquivo', form.arquivo); // Adiciona o arquivo diretamente
      formData.append('empresa', form.empresa || '');
      formData.append('filial', form.filial || '');
      formData.append('armazem', form.armazem || '');
      formData.append('tipo_bloqueio', form.tipo_bloqueio || '');
      formData.append('criar_estoque', String(form.criaEstoque));

      console.log('📦 FormData enviado:', [...formData.entries()]);

      // 🚀 Faz o upload diretamente com fetch
      const response = await fetch('http://209.97.151.222:8003/api/v1/inventario/upload/', {
        method: 'POST',
        headers: {
          Authorization: `Bearer ${token}`,
          //'Content-Type': 'multipart/form-data',
        },
        body: formData,
      });

      const data = await response.json();
      console.log('✅ Resposta do servidor:', data);

      if (response.ok && data?.success) {
        addNotification('success', 'Importação Realizada', 'Planilha importada com sucesso!');
        setJsonResponse(data);
        setForm((prev) => ({ ...prev, arquivo: null }));
      } else {
        addNotification('danger', 'Erro na Importação', data?.message || 'Erro no upload.');
        setJsonResponse(data);
      }
    } catch (error) {
      console.error('❌ Erro ao enviar arquivo:', error);
      addNotification('danger', 'Erro', 'Falha ao enviar o arquivo CSV.');
    }
  };

  const exportToExcel = () => {
    if (!jsonResponse || !jsonResponse.status) {
      addNotification('warning', 'Aviso', 'Nenhum dado disponível para exportação.');
      return;
    }

    const { criados, atualizados, erros } = jsonResponse.status;

    // Converte os dados em um formato tabular para o Excel
    const data = [
      ...criados.map((item: string, index: number) => ({ Tipo: 'Criado', Mensagem: item })),
      ...atualizados.map((item: any, index: number) => ({
        Tipo: 'Atualizado',
        Linha: Object.keys(item)[0],
        Mensagem: Object.values(item)[0],
      })),
      ...erros.map((item: string, index: number) => ({ Tipo: 'Erro', Mensagem: item })),
    ];

    const worksheet = XLSX.utils.json_to_sheet(data); // Converte o JSON para uma planilha
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Retorno do Servidor');

    XLSX.writeFile(workbook, 'retorno_servidor.xlsx'); // Salva o arquivo Excel
  };

  return (
    <div style={{ display: 'flex', gap: '2rem', padding: '2rem' }}>
      <div style={{ flex: 1, maxWidth: '600px', backgroundColor: '#f9f9f9', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)' }}>
        <FormCad
          fields={[
            {
              name: 'empresa',
              label: (
                <>
                  <span style={{ fontWeight: 'bold', color: '#000' }}>Empresa</span>{' '}
                  <span style={{ color: 'red' }}>*</span>
                </>
              ),
              value: form.empresa,
              onChange: handleChange,
              type: 'text',
              autoComplete: 'off',
              maxLength: 2,
              onSearch: () => setShowModalEmpresa(true), // Adiciona a lupa de consulta para empresa
            },
            {
              name: 'filial',
              label: (
                <>
                  <span style={{ fontWeight: 'bold', color: '#000' }}>Filial</span>{' '}
                  <span style={{ color: 'red' }}>*</span>
                </>
              ),
              value: form.filial,
              onChange: handleChange,
              type: 'text',
              autoComplete: 'off',
              maxLength: 4,
              onSearch: () => {
                if (!form.empresa) {
                  addNotification('danger', 'Erro', 'Selecione uma empresa antes de buscar a filial.');
                  return;
                }
                setShowModalFilial(true); // Adiciona a lupa de consulta para filial
              },
            },
            {
              name: 'armazem',
              label: (
                <>
                  <span style={{ fontWeight: 'bold', color: '#000' }}>Armazém</span>{' '}
                  <span style={{ color: 'red' }}>*</span>
                </>
              ),
              value: form.armazem,
              onChange: handleChange,
              type: 'text',
              autoComplete: 'off',
              maxLength: 5,
              onSearch: () => {
                if (!form.empresa || !form.filial) {
                  addNotification('danger', 'Erro', 'Selecione uma empresa e filial antes de buscar o armazém.');
                  return;
                }
                setShowModalArmazem(true);
              },
            },
            {
              name: 'tipo_bloqueio',
              label: (
                <>
                  <span style={{ fontWeight: 'bold', color: '#000' }}>Tipo de Bloqueio</span>{' '}
                  <span style={{ color: 'red' }}>*</span>
                </>
              ),
              value: form.tipo_bloqueio,
              onChange: handleChange,
              type: 'text',
              readOnly: true,
              onSearch: () => {
                if (!form.empresa || !form.filial) {
                  addNotification('danger', 'Erro', 'Selecione uma empresa e filial antes de buscar o tipo de bloqueio.');
                  return;
                }
                setShowModalBloqueio(true); // Ajustado para exibir o modal corretamente
              },
            },
          ]}
          onSubmit={handleSubmit}
          titulo="Importar Inventário"
          caminho="Inventário > Importação"
        >
          <div style={{  flexDirection: 'column', gap: '1rem', marginTop: '1rem' , border: '1px solid #000000', padding: '1rem', borderRadius: '4px', backgroundColor: '#fff' }}>
            <UploadCSV
              onFileSelect={(file) => {
                if (!file) {
                  console.error('Nenhum arquivo selecionado.');
                  return;
                }

                const formData = new FormData();
                formData.append('arquivo', file); // Adiciona o arquivo ao FormData
                formData.append('empresa', form.empresa || '');
                formData.append('filial', form.filial || '');
                formData.append('armazem', form.armazem || '');
                formData.append('tipo_bloqueio', form.tipo_bloqueio || '');
                formData.append('criar_estoque', String(form.criaEstoque));

                console.log('📦 FormData enviado:', [...formData.entries()]);

                // Atualiza o estado com o arquivo selecionado
                setForm((prev) => ({ ...prev, arquivo: file }));
              }}
            />
           </div>
            <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="checkbox"
                name="criaEstoque"
                checked={form.criaEstoque}
                onChange={handleChange}
              />
              Criar Estoque
            </label>
           {/*} <label style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="checkbox"
                name="tipo_bloqueio"
                checked={form.tipo_bloqueio}
                onChange={handleChange}
              />
              Fixo
            </label>*/}
         
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginTop: '1rem' }}>
            <BotaoPadrao
              label="Cancelar"
              onClick={() => setForm({
                empresa: '', 
                filial: '',
                criaEstoque: false,
                tipo_bloqueio: false,
                arquivo: null,
                armazem: '',
              })}
              tipo="vermelho"
            />
            <BotaoPadrao
              label="Importar"
              type="submit"
              onClick={() => {}}
              tipo="verde"
            />
          </div>
                <div style={{ marginTop: '1rem' }}>
        <BotaoPadrao
          label="Exportar Retorno"
          onClick={exportToExcel} // Função para exportar para Excel
          tipo="azul"
          style={{
            padding: '0.5rem 1rem',
            backgroundColor: '#4caf50',
            color: '#fff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)', // Adiciona sombra ao botão
          }}
        />
      </div>
        </FormCad>
      </div>
      <div style={{ flex: 1, padding: '1rem', backgroundColor: '#ffffff', borderRadius: '8px', boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)', overflowY: 'auto', maxHeight: '400px' }}>
        <h3>Retorno do Servidor</h3>
        <pre style={{ whiteSpace: 'pre-wrap', wordWrap: 'break-word' }}>
          {jsonResponse ? JSON.stringify(jsonResponse, null, 2) : 'Nenhum dado enviado ainda.'}
        </pre>
      </div>

      {/* Modal de Confirmação */}
      {showModal && (
        <div className="modal fade show" style={{ display: 'block' }}>
          <div className="modal-dialog">
            <div className="modal-content">
              <div className="modal-header">
                <h4 className="modal-title">Confirmação</h4>
                <button type="button" className="btn-close" onClick={() => setShowModal(false)}></button>
              </div>
              <div className="modal-body">
                <div className="alert alert-danger">
                  <h5><i className="fa fa-info-circle"></i> Confirmação Necessária</h5>
                  <p>Tem certeza de que deseja realizar esta ação? Esta operação não pode ser desfeita.</p>
                </div>
              </div>
              <div className="modal-footer">
                <button className="btn btn-white" onClick={() => setShowModal(false)}>Cancelar</button>
                <button className="btn btn-danger" onClick={confirmSubmit}>Confirmar</button>
              </div>
            </div>
          </div>
        </div>
      )}
    {progress > 0 && (
      <div style={{ marginTop: '1rem' }}>
        <p>Progresso do upload: {progress}%</p>
        <div style={{ width: '100%', backgroundColor: '#ddd', height: '8px', borderRadius: '4px' }}>
          <div
            style={{
              width: `${progress}%`,
              backgroundColor: '#4caf50',
              height: '8px',
              borderRadius: '4px',
              transition: 'width 0.2s ease',
            }}
          />
        </div>
      </div>
    )}

      {/* Modais para seleção de empresa, filial e tipo de bloqueio */}
      {showModalEmpresa && (
        <SelectModal
          title="Selecionar Empresa"
          url="http://209.97.151.222:8003/api/v1/empresa/"
          displayField={(item: any) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(empresa) => {
            setForm((prev) => ({ ...prev, empresa: empresa.codigo, filial: '' }));
            setShowModalEmpresa(false);
          }}
          onClose={() => setShowModalEmpresa(false)}
        />
      )}

      {showModalFilial && (
        <SelectModal
          title="Selecionar Filial"
          url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${form.empresa}`}
          displayField={(item: any) => `${item.codigo} - ${item.nome_fantasia}`}
          onSelect={(filial) => {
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
          onSelect={(armazem: { codigo: string; descricao: string }) => {
            setForm((prev) => ({ ...prev, armazem: armazem.codigo }));
            setShowModalArmazem(false);
          }}
					onClose={() => setShowModalArmazem(false)}
				/>
			)}

      {showModalBloqueio && (
        <SelectModal
          title="Selecionar Tipo de Bloqueio"
          url={`http://209.97.151.222:8003/api/v1/endereco-bloqueio/?empresa=${form.empresa}&filial=${form.filial}`}
          displayField={(item) => `${(item as { codigo: string; descricao: string }).codigo} - ${(item as { codigo: string; descricao: string }).descricao}`}
          onSelect={(bloqueio) => {
            setForm((prev) => ({ ...prev, tipo_bloqueio: bloqueio.codigo })); // Atualiza o estado com o tipo de bloqueio selecionado
            setShowModalBloqueio(false); // Fecha o modal corretamente
          }}
          onClose={() => setShowModalBloqueio(false)} // Garante que o modal será fechado ao clicar no botão de fechar
        />
      )}

    </div>
  );
}
