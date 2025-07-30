'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from "@/utils/auth";
import Head from 'next/head';
import { useLoginPage } from '/';
import styles from '@/styles/UserDropdown.module.css';

import CadastroUsuario from './CadastroUsuario';
import CadastroArmazem from './cadarm';
import CadastroTransportadora from './cadtra';
import Relatorio from './Relatorio';
import ConsultaProduto from './consulta';
import CadastroEmpresa from './cademp';
import CadastroFilial from './cadfil';
import CadastroProduto from './cadpro';
import CadastroFornecedor from './cadfor';
import CadastroBloqueioProduto from './cadblo';
import CadastroTipo from './cadtip';
import CadastroEndereco from './cadend';
import CadastroPerfil from './cadperfil';
import CadastroPerfis from './cadperfis';
import CadTeste from './consulped';
import CadastroUz from './caduz';
import CadastroPedido from './cadpedi';
import CadastroVariacao from './cadvar';
import CadastroCliente from './cadcli';
import CadPerfil from './cadgpperf';

import BotaoOffcanvas from '../components/BotaoOffcanvas';
import UserDropdown from '../components/UserDropdown';

export default function PainelPrincipal() {
  const [paginaAtual, setPaginaAtual] = useState('relatorio');
  const { tema } = useTheme();
  {/*const isEscuro = tema === 'escuro';*/}
  const router = useRouter();

  useEffect(() => {
    import('bootstrap/dist/css/bootstrap.min.css');
    import('bootstrap/dist/js/bootstrap.bundle.min.js');
  }, []);

  useEffect(() => {
    const validarToken = async () => {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        alert("Sessão expirada ou não autenticada. Faça login novamente.");
        router.push('/');
      }
    };
    validarToken();
  }, [router]);

  useEffect(() => {
    const intervalo = setInterval(() => {
      refreshTokenIfNeeded();
    }, 25 * 60 * 1000);
    return () => clearInterval(intervalo);
  }, []);

  const handleClick = (opcao) => {
    if (opcao === 'Sair') {
      localStorage.clear();
      router.push('/');
    } else {
      setPaginaAtual(opcao);
    }
  };

  const renderConteudo = () => {
    switch (paginaAtual) {
      case 'relatorio': return <Relatorio />;
      case 'consulta': return <ConsultaProduto />;
      case 'cadastroUsuario': return <CadastroUsuario />;
      case 'cademp': return <CadastroEmpresa />;
      case 'cadfil': return <CadastroFilial />;
      case 'cadarm': return <CadastroArmazem />;
      case 'cadtra': return <CadastroTransportadora />;
      case 'cadfor': return <CadastroFornecedor />;
      case 'cadpro': return <CadastroProduto />;
      case 'cadblo': return <CadastroBloqueioProduto />;
      case 'cadtip': return <CadastroTipo />;
      case 'cadend': return <CadastroEndereco />;
      case 'cadperfil': return <CadastroPerfil />;
      case 'cadperfis': return <CadastroPerfis />;
      case 'consulped': return <CadTeste />;
      case 'cadpedi': return <CadastroPedido />;
      case 'caduz': return <CadastroUz />;
      case 'cadvar': return <CadastroVariacao />;
      case 'cadcli': return <CadastroCliente />;
      case 'cadperf': return <CadPerfil />
      default: return <p>Selecione uma opção no menu.</p>;
    }
  };

  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>

      <div style={{
        height: '100vh',
        display: 'flex',
        //backgroundColor: '#f0f0f0',//
        color:'#rgba(15, 15, 15, 1)'
      }}>
        {/* Sidebar */}
        <div style={{
          width: '90px',
          //backgroundColor: '#000000ff',
          padding: '1rem 0.5rem',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
            <img src="/logo2.jpg" alt="Logo" style={{ width: '70px', borderRadius: '0.5rem' }} />

            <BotaoOffcanvas id="offcanvasRelatorio" imagem="/lupa.png" titulo="Relatorio" menuOpcoes={[
              { label: 'Relatório Estoque', onClick: () => handleClick('relatorio') },
              { label: 'Consulta Pedido', onClick: () => handleClick('consulped') },
            ]} />

            <BotaoOffcanvas id="offcanvasConsultaProduto" imagem="/lupa.png" titulo="Consulta" menuOpcoes={[
              { label: 'Cadastro Usuários', onClick: () => handleClick('/') },
            ]} />

            <BotaoOffcanvas id="offcanvascadastroUsuario" imagem="/cad_user.png" titulo="Usuario" menuOpcoes={[
              { label: 'Cadastro Usuários', onClick: () => handleClick('cadastroUsuario') },
              { label: 'Cadastro Perfil', onClick: () => handleClick('cadperfil') },
              { label: 'Cadastro de Perfis', onClick: () => handleClick('cadperfis') },
              {label: 'Cadastro de Perfis2', onClick: () => handleClick('cadperf') },
            ]} />

            <BotaoOffcanvas id="offcanvascademp" imagem="/cad_emp.png" titulo="Empresa" menuOpcoes={[
              { label: 'Cadastro Empresa', onClick: () => handleClick('cademp') },
              { label: 'Cadastro Filial', onClick: () => handleClick('cadfil') },
            ]} />

            <BotaoOffcanvas id="offcanvascadarm" imagem="/cad_arm.png" titulo="Armazém" menuOpcoes={[
              { label: 'Cadastro Armazem', onClick: () => handleClick('cadarm') },
              { label: 'Cadastro Uz', onClick: () => handleClick('caduz') },
            ]} />

            <BotaoOffcanvas id="offcanvascadtra" imagem="/cad_tra.png" titulo="Cad Tra" menuOpcoes={[
              { label: 'Cadastro Transportadora', onClick: () => handleClick('cadtra') },
            ]} />

            <BotaoOffcanvas id="offcanvascadcli" imagem="/.png" titulo="Clientes" menuOpcoes={[
              { label: 'Cadastro Cliente', onClick: () => handleClick('cadcli') },
            ]} />

            <BotaoOffcanvas id="offcanvascadfor" imagem="/cad_for.png" titulo="Cad For" menuOpcoes={[
              { label: 'Cadastro Fornecedor', onClick: () => handleClick('cadfor') },
            ]} />

            <BotaoOffcanvas id="offcanvascadpro" imagem="/cad_pro.png" titulo="Cad Pro" menuOpcoes={[
              { label: 'Cadastro Produto', onClick: () => handleClick('cadpro') },
            ]} />

            <BotaoOffcanvas id="offcanvascadblo" imagem="/bloq.png" titulo="Cad Blo" menuOpcoes={[
              { label: 'Cadastro Bloqueio endereço', onClick: () => handleClick('cadblo') },
            ]} />

            <BotaoOffcanvas id="offcanvascadtip" imagem="/local_est.png" titulo="Endereço" menuOpcoes={[
              { label: 'Cadastro Tipo endereço', onClick: () => handleClick('cadtip') },
              { label: 'Cadastro Endereço', onClick: () => handleClick('cadend') },
            ]} />

            <BotaoOffcanvas id="offcanvascadpedi" imagem="/cad_arm.png" titulo="Pedidos" menuOpcoes={[
              { label: 'Cadastro Pedido', onClick: () => handleClick('cadpedi') },
              { label: 'Consulta Pedido', onClick: () => handleClick('consulped') },
            ]} />
          </div>

          {/* Botão sair */}
          <button
            onClick={() => handleClick('Sair')}
            title="Sair"
            style={{
              backgroundColor: 'transparent',
              border: 'none',
              cursor: 'pointer',
              padding: '0.5rem',
            }}
          >
            <img
              src="/logout.svg"
              alt="Sair"
              style={{
                backgroundColor: paginaAtual === '' ? '#22c55e' : '#f0f0f0',
                width: '75px',
                height: '40px',
                objectFit: 'contain',
                filter: 'drop-shadow(0 0 2px #ffffff)',
              }}
            />
          </button>
        </div>

        {/* Área principal */}
        <div style={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          //overflow: 'hidden',
        }}>
          {/* Cabeçalho */}
          <div style={{
            height: '71px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            padding: '0 1.5rem',
            backgroundColor: '#ffffff',
            borderBottom: '2px solid #2e2e2e',
            flexShrink: 0,
          }}>
            <div>
              <span  className={styles.hideOnMobile} style={{ fontWeight: 'bold', fontSize: '1rem' }}>
                BR Motorsport
              </span>
            </div>
            <UserDropdown />
          </div>

          {/* Conteúdo */}
          <div style={{
            flexGrow: 1,
            //overflowY: 'auto',
            padding: '2rem',
            backgroundColor: '#ffffff',
          }}>
            {renderConteudo()}
          </div>
        </div>
      </div>
    </>
  );
}
