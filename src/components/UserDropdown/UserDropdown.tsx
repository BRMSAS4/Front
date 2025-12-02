import React, { useState, useEffect, useRef } from 'react';
import { useUserContext } from '@/contexts/UserContext';
import { apiClient } from '@/services/api/apiClient';

import DropdownNotification from '@/components/DropdownNotification/notifications';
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

        if (!response.success) {
          console.error('Erro ao buscar dados do usuário:', response.error);
          return;
        }

        const data = response.data; // Acessa o objeto "data" do retorno
        const email = data.email; // Obtém o campo 'email'
        if (email && email !== username) {
          setUsername(email); // Atualiza o estado com o email do usuário
          localStorage.setItem('username', email); // Armazena o email no localStorage
        }

        // Se empresa/filial não estão definidos, busca do retorno da API
        if (!empresaSelecionada && data.empresa) {
          setEmpresaSelecionada(data.empresa);
        }

        if (!filialSelecionada && data.filial) {
          setFilialSelecionada(data.filial);
        }
      } catch (error) {
        console.error('Erro ao buscar dados do usuário:', error);
      }
    };

    fetchUserData();
  }, [empresaSelecionada, filialSelecionada, username]);

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>
       {/* 🏢 Resumo Empresa + Filial */}
        {(empresaSelecionada || filialSelecionada) && (
          <div
            style={{
              display: 'flex',
              justifyContent: 'flex-start',
              alignItems: 'center',
              background: '#f8f9fa',
              borderRadius: 6,
              padding: '0.10rem 0.75rem',
              marginBottom: '0.15rem',
              gap: '1.5rem',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              fontSize: '0.875rem',
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <strong style={{ color: '#333', fontSize: '0.875rem' }}>Empresa:</strong>
              <span style={{ color: '#555' }}>
                {localStorage.empresaSelecionada === "03"
                  ? "03 Br Motorsport"
                  : empresaSelecionada || '-'}
              </span>
            </div>

            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '0.5rem',
              }}
            >
              <strong style={{ color: '#333', fontSize: '0.875rem' }}>Filial:</strong>
              <span style={{ color: '#555' }}>
                {localStorage.filialSelecionada === "0101"
                  ? "0101 Fábrica"
                  : filialSelecionada || '-'}
              </span>
            </div>
          </div>
        )}
      <div ref={wrapperRef} className={styles.container}>
        {/* Empresa */}
        <div className={styles.infoBox}>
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
        </div>

        {/* Filial */}
        <div className={styles.infoBox}>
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
