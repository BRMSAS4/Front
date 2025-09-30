import React, { useState, useEffect, useRef } from 'react';
import { useUserContext } from '@/contexts/UserContext';
import { useTheme } from '@/contexts/ThemeContext';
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
        const response = await fetch('http://159.65.242.223:8003/api/v1/accounts/me/', {
          headers: {
            Authorization: `Bearer ${accessToken}`,
          },
        });

        if (!response.ok) {
          console.error('Erro ao buscar dados do usuário:', response.status);
          return;
        }

        const data = await response.json();
        const nome = data.data.username;
        if (nome && nome !== username) {
          setUsername(nome);
          localStorage.setItem('username', nome);
        }

        // Se empresa/filial não estão definidos, busca a primeira da API
        if (!empresaSelecionada) {
          const empRes = await fetch('http://159.65.242.223:8003/api/v1/empresa/', {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
          if (empRes.ok) {
            const empData = await empRes.json();
            const primeiraEmpresa = empData.results?.[0]?.codigo || empData[0]?.codigo;
            if (primeiraEmpresa) setEmpresaSelecionada(primeiraEmpresa);
          }
        }
        if (!filialSelecionada && empresaSelecionada) {
          const filRes = await fetch(`http://159.65.242.223:8003/api/v1/filial/?empresa=${empresaSelecionada}`, {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
          if (filRes.ok) {
            const filData = await filRes.json();
            const primeiraFilial = filData.results?.[0]?.codigo || filData[0]?.codigo;
            if (primeiraFilial) setFilialSelecionada(primeiraFilial);
          }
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

      <div ref={wrapperRef} className={styles.container}>
        {/* Empresa */}
        <div className={styles.infoBox}>
          <span className={styles.label}>Empresa:</span>
          <div className={styles.valueBox} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <span>{ready ? (empresaSelecionada || '0') : '0'}</span>
            {showModalEmpresa && (
              <SelectModal
                title="Selecionar Empresa"
                url="http://159.65.242.223:8003/api/v1/empresa/"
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
                url="http://159.65.242.223:8003/api/v1/filial/"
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

        {/* Notificação */}
        <div className={styles.notifyBox}>
          <a href="#">
            <img src="/bell.svg" alt="Notificações" className={styles.avatar} />
          </a>
        </div>

        {/* Botão de usuário */}
        <button
          className={buttonClassName}
          onClick={toggleDropdown}
        >
          {/* Aqui fica a foto/avatar do usuário */}
          <img
            src="/user.png"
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
              (e.currentTarget as HTMLImageElement).src = "/user.png";
            }}
          />
          <span className={styles.name}>
            {username ? username.split('@')[0] : 'Usuário'}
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
            <a href="Relatorios/RelUsers" className={styles.item} style={{ color: '#222', background: 'none' }}>Visualizar Perfil</a>
            <a href="consulta" className={styles.item} style={{ color: '#222', background: 'none' }}>Acessos</a>
            <a href="/" className={styles.item} style={{ color: '#222', background: 'none' }}>Log Out</a>
          </div>
        )}
      </div>
    </>
  );
}
            