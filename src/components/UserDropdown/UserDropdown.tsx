import React, { useState, useEffect, useRef } from 'react';
import { useUserContext } from '@/contexts/UserContext';
import { useTheme } from '@/contexts/ThemeContext';
import { apiClient } from '@/services/api/apiClient';

import DropdownNotification from '@/components/Notificacoes/notifications';
import SelectModal from '@/components/GetApi/ModalGet';
import styles from '@/styles/UserDropdown.module.css';
import Head from 'next/head';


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

export default function UserDropdown() {
  const [ready, setReady] = useState(false);
  useEffect(() => { setReady(true); }, []);
  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);
  const [open, setOpen] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);
  const [username, setUsername] = useState('');
  const { tema } = useTheme();
  const dropdownClassName = styles.dropdown;
  const buttonClassName = styles.button;
  //const valor = localStorage.getItem("UserName");

  // Usa o contexto global para empresa/filial
  const {
    empresaSelecionada,
    filialSelecionada,
    setEmpresaSelecionada,
    setFilialSelecionada
  } = useUserContext();

  // Limite de caracteres
  const EMPRESA_MAX = 2;
  const FILIAL_MAX = 4;
  const [limiteEmpresa, setLimiteEmpresa] = useState(false);
  const [limiteFilial, setLimiteFilial] = useState(false);

  // Validação de limite ao alterar empresa/filial
  const handleEmpresaChange = (valor: string) => {
    setEmpresaSelecionada(valor);
    setLimiteEmpresa(valor.length >= EMPRESA_MAX);
  };
  const handleFilialChange = (valor: string) => {
    setFilialSelecionada(valor);
    setLimiteFilial(valor.length >= FILIAL_MAX);
  };

  const toggleDropdown = () => setOpen(prev => !prev);

  // Fecha o dropdown ao clicar fora do componente
  useEffect(() => {
    if (!open) return;

    const handleClickOutside = (event: MouseEvent) => {
      const target = event.target as Node;
      if (wrapperRef.current && !wrapperRef.current.contains(target)) {
        setOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [open]);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        const accessToken = localStorage.getItem('accessToken');
        if (!accessToken) return;

        // Busca dados do usuário
        const response = await apiClient.post('/accounts/', {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        if (!response.ok) {
          console.error('Erro ao buscar dados do usuário:', response.error);
          return;
        }

        const responseData = await response.json();
        const data = responseData.data; // Acessa o objeto "data" do retorno
        const email = data.email; // Obtém o campo 'email'
        if (email && email !== username) {
          setUsername(email); // Atualiza o estado com o email do usuário
          localStorage.setItem('username', email); // Armazena o email no localStorage
        }

        // Posicionar na primeira empresa e filial retornadas
        if (data.empresas && data.empresas.length > 0) {
          const primeiraEmpresa = data.empresas[0];
          handleEmpresaChange(primeiraEmpresa.codigo);
        }

        if (data.filiais && data.filiais.length > 0) {
          const primeiraFilial = data.filiais[0];
          handleFilialChange(primeiraFilial.codigo);
        }
      } catch (error) {
        console.error('Erro ao buscar dados do usuário:', error);
      }
    };

    fetchUserData();
  }, [empresaSelecionada, filialSelecionada, username]);

  const [empresaDescricao, setEmpresaDescricao] = useState('');
  const [filialDescricao, setFilialDescricao] = useState('');

  useEffect(() => {
    const fetchEmpresaDescricao = async () => {
      if (!empresaSelecionada) return;

      try {
        const response = await apiClient.get(`/empresa/${empresaSelecionada}/`);
        if (response.success) {
          setEmpresaDescricao(response.data.nome_fantasia);
        } else {
          console.error('Erro ao buscar descrição da empresa:', response.error);
        }
      } catch (error) {
        console.error('Erro ao buscar descrição da empresa:', error);
      }
    };

    const fetchFilialDescricao = async () => {
      if (!empresaSelecionada || !filialSelecionada) return;

      try {
        const response = await apiClient.get(`/filial/${filialSelecionada}/?empresa=${empresaSelecionada}`);
        if (response.success) {
          setFilialDescricao(response.data.nome_fantasia);
        } else {
          console.error('Erro ao buscar descrição da filial:', response.error);
        }
      } catch (error) {
        console.error('Erro ao buscar descrição da filial:', error);
      }
    };

    fetchEmpresaDescricao();
    fetchFilialDescricao();
  }, [empresaSelecionada, filialSelecionada]);

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>

      <div ref={wrapperRef} className={styles.container}>
        {/* Empresa e Filial */}
        <div className={styles.infoBox}>
          <h1
            style={{
              textAlign: 'left', // Alinhado à esquerda
              fontSize: '1.1rem', // Tamanho da fonte ajustado
              fontWeight: 'bold',
              fontStyle: 'italic', // Texto em itálico
              margin: '0.5rem 0',
              color: '#2c3e50', // Cor mais amigável
              backgroundColor: '#ecf0f1', // Fundo suave para destaque
              padding: '0.5rem', // Espaçamento interno
              borderRadius: '8px', // Bordas arredondadas
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)', // Sombra leve
            }}
          >
              Empresa: <span style={{ color: '#2980b9' }}>{empresaSelecionada || 'N/A'}</span> - {empresaDescricao || 'Descrição não encontrada'}
          </h1>
          <h1
            style={{
              textAlign: 'left', // Alinhado à esquerda
              fontSize: '1.1rem', // Tamanho da fonte ajustado
              fontWeight: 'bold',
              fontStyle: 'italic', // Texto em itálico
              margin: '0.5rem 0',
              color: '#2c3e50', // Cor mais amigável
              backgroundColor: '#ecf0f1', // Fundo suave para destaque
              padding: '0.5rem', // Espaçamento interno
              borderRadius: '8px', // Bordas arredondadas
              boxShadow: '0 2px 4px rgba(0, 0, 0, 0.1)', // Sombra leve
            }}
          >
            Filial: <span style={{ color: '#27ae60' }}>{filialSelecionada || 'N/A'}</span> - {filialDescricao || 'Descrição não encontrada'}
          </h1>
          <span className={styles.label}>Empresa:</span>
          <div className={styles.valueBox} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>{ready ? (empresaSelecionada || '0') : '0'}</span>
            {showModalEmpresa && (
              <SelectModal
                title="Selecionar Empresa"
                url="http://209.97.151.222:8003/api/v1/empresa/"
                displayField={(item: Empresa) => `${item.codigo} - ${item.nome_fantasia}`}
                onSelect={(empresa: Empresa) => {
                  handleEmpresaChange(empresa.codigo);
                  setShowModalEmpresa(false);
                }}
                onClose={() => setShowModalEmpresa(false)}
              />
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowModalEmpresa(true)}
            style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
          >
            🔍
          </button>

          <span className={styles.label}>Filial:</span>
          <div className={styles.valueBox} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>{filialSelecionada || '0'}</span>
            {showModalFilial && (
              <SelectModal
                title="Selecionar Filial"
                url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${empresaSelecionada}`}
                displayField={(item: Filial) => `${item.codigo} - ${item.nome_fantasia}`}
                onSelect={(filial: Filial) => {
                  handleFilialChange(filial.codigo);
                  setShowModalFilial(false);
                }}
                onClose={() => setShowModalFilial(false)}
              />
            )}
          </div>
          <button
            type="button"
            onClick={() => setShowModalFilial(true)}
            style={{ border: 'none', background: 'transparent', cursor: 'pointer' }}
          >
            🔍
          </button>
        </div>

        {/* Notificações */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <i className="bi bi-bell"></i>
          <DropdownNotification />
        </div>

        {/* Botão de usuário */}
        <button
          className={buttonClassName}
          onClick={toggleDropdown}
        >
          {/* Aqui fica a foto/avatar do usuário */}
          <img
            src=""//user.png
            alt="Avatar"
            className={styles.avatar}
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              objectFit: 'cover',
              background: '#eee'
            }}
            onError={e => {
              // Se não encontrar a imagem, mostra um fallback
              (e.currentTarget as HTMLImageElement).src = "";//user.png
            }}
          />
          <span className={styles.name}>
            {/*{valor ? valor : 'Usuário'}*/}
          </span>
          <span className={styles.arrow}>▼</span>
        </button>

        {/* Dropdown */}
        {open && (
          <div
            className={dropdownClassName}
            style={{
              background: '#fff', // Garante fundo branco
              color: '#222',      // Garante texto escuro
              boxShadow: '0 2px 12px #0001',
              borderRadius: 8,
              minWidth: 180,
              zIndex: 99,
              position: 'absolute',
              right: 0,
              top: '100%',
            }}
          >
            {/* <a href="relgerais/RelUsers" className={styles.item} style={{ color: '#222', background: 'none' }}>Visualizar Perfil</a> 
            <a href="consulta" className={styles.item} style={{ color: '#222', background: 'none' }}>Acessos</a>*/}
            <a href="/" className={styles.item} style={{ color: '#222', background: 'none' }}>Log Out</a>
          </div>
        )}
      </div>
    </>
  );
}
