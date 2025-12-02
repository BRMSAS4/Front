'use client';

import React, { useState, ChangeEvent, useEffect } from 'react';
import { useUserContext } from '@/contexts/UserContext';
import { ReactNotifications } from 'react-notifications-component';
import { addNotification } from '@/components/Notificacao/notification';
import { apiClient } from '@/services/api/apiClient';

import 'react-notifications-component/dist/theme.css';
import FormCad from '@/components/Form/FormCad';
import SelectModal from '@/components/GetApi/ModalGet';
import BotaoPadrao from '@/components/Button/BotaoPadrao';
import InputForm from '@/components/Form/InputForm';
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

export default function CadastroArmazem() {
  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [form, setForm] = useState({
    empresa: '',
    filial: '',
    codigo: '',
    descricao: '',
  });

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [filtros, setFiltros] = useState({ empresa: '', filial: '' });
  const [dadosRelatorio, setDadosRelatorio] = useState<Record<string, any>[]>([]);

  const colunasRelatorio: Coluna[] = [
    { chave: 'empresa_codigo', titulo: 'Empresa' },
    { chave: 'filial_codigo', titulo: 'Filial' },
    { chave: 'codigo', titulo: 'Código' },
    { chave: 'descricao', titulo: 'Descrição' },
  ];

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? String(checked) : value,
    }));
  };

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    // 🔸 Validação obrigatória
    if (!form.empresa || !form.filial || !form.codigo || !form.descricao) {
      addNotification(
        'warning',
        'Campos obrigatórios',
        'Preencha todos os campos antes de salvar.',
        'top-left'
      );
      return;
    }

    try {
      const token = localStorage.getItem('accessToken');
      if (!token) {
        addNotification(
          'danger',
          'Usuário não autenticado',
          'Faça login novamente antes de continuar.',
          'top-left'
        );
        return;
      }

      //console.log('Enviando dados:', form);

      const response = await apiClient.post('/armazem/', form);

      if (response.success) {
        addNotification(
          'success',
          'Sucesso!',
          'Armazém cadastrado com sucesso!',
          'top-left'
        );

        // Limpa campos
        setForm((prev) => ({
          ...prev,
          codigo: '',
          descricao: '',
        }));
      } else {
        addNotification(
          'danger',
          'Erro ao cadastrar',
          response.data.message || 'Verifique os dados e tente novamente.',
          'top-left'
        );
      }
    } catch (error) {
      console.error('Erro ao enviar os dados:', error);
      addNotification(
        'danger',
        'Erro inesperado',
        'Não foi possível enviar os dados. Tente novamente mais tarde.',
        'top-left'
      );
    }
  };

  const carregarRelatorio = async () => {
    try {
      const query = new URLSearchParams();

      const resultado = await apiClient.get(
        `/armazem/?empresa=${empresaSelecionada}&filial=${filialSelecionada}`
      );

      if (resultado.success && resultado.data.results) {
        setDadosRelatorio(resultado.data.results);
      } else {
        addNotification('warning', 'Atenção', 'Nenhum dado encontrado para o relatório.');
      }
    } catch (error) {
      console.error('Erro ao carregar relatório:', error);
      addNotification('danger', 'Erro', 'Erro ao carregar relatório de armazéns.');
    }
  };

  // Atualiza empresa e filial ao mudar no contexto
  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      empresa: empresaSelecionada || '',
      filial: filialSelecionada || '',
    }));
  }, [empresaSelecionada, filialSelecionada]);

  return (
    <>
      {/* 🔔 Container global de notificações */}
      <ReactNotifications />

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
            onSearch: () => setShowModalEmpresa(true),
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
                addNotification(
                  'warning',
                  'Atenção',
                  'Selecione uma empresa antes de escolher a filial.',
                  'top-left'
                );
                return;
              }
              setShowModalFilial(true);
            },
          },
          {
            name: 'codigo',
            label: (
              <>
                <span style={{ fontWeight: 'bold', color: '#000' }}>Código</span>{' '}
                <span style={{ color: 'red' }}>*</span>
              </>
            ),
            value: form.codigo,
            onChange: handleChange,
            type: 'text',
            autoComplete: 'off',
            maxLength: 4,
          },
          {
            name: 'descricao',
            label: (
              <>
                <span style={{ fontWeight: 'bold', color: '#000' }}>Descrição</span>{' '}
                <span style={{ color: 'red' }}>*</span>
              </>
            ),
            value: form.descricao,
            onChange: handleChange,
            type: 'text',
            autoComplete: 'off',
            maxLength: 60,
          },
        ]}
        onSubmit={handleSubmit}
        titulo="Cadastro de Armazém"
        caminho="Estoque > Armazém"
      >
        {/* Modal de seleção de empresa */}
        {showModalEmpresa && (
          <SelectModal
            title="Selecionar Empresa"
            url="http://209.97.151.222:8003/api/v1/empresa/"
            displayField={(item: Empresa) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(empresa: Empresa) => {
              setForm({ ...form, empresa: empresa.codigo, filial: '' });
              setShowModalEmpresa(false);
            }}
            onClose={() => setShowModalEmpresa(false)}
          />
        )}

        {/* Modal de seleção de filial */}
        {showModalFilial && (
          <SelectModal
            title="Selecionar Filial"
            url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${empresaSelecionada}`}
            displayField={(item: Filial) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(filial: Filial) => {
              setForm({ ...form, filial: filial.codigo });
              setShowModalFilial(false);
            }}
            onClose={() => setShowModalFilial(false)}
          />
        )}

        <div
          style={{
            display: 'flex',
            gap: '1rem',
            justifyContent: 'flex-end',
            marginTop: '2rem',
          }}
        >
          <BotaoPadrao
            label="Cancelar"
            onClick={() =>
              setForm({
                empresa: '',
                filial: '',
                codigo: '',
                descricao: '',
              })
            }
            tipo="vermelho"
          />
          <BotaoPadrao
            label="Salvar"
            type="submit"
            onClick={handleSubmit}
            tipo="verde"
          />
        </div>
      </FormCad>

      {/* Filtros para o relatório */}
      <div style={{ marginTop: '1rem' }}>

        <div style={{ display: 'flex', gap: '0.5rem', marginBottom: '0.5rem' }}>
        
          <BotaoPadrao
            label="Filtrar"
            onClick={carregarRelatorio}
            tipo="verde"
          />
        </div>
      </div>

      {/* Relatório de armazéns */}
      <div style={{ marginTop: '1rem' }}>
        <h2 style={{ marginBottom: '0.5rem', fontSize: '1.2rem' }}>Relatório de Armazéns</h2>
        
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
