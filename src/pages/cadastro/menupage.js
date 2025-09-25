'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from '@/services/auth';

import Head from 'next/head';
import styles from '@/styles/UserDropdown.module.css';
import UserDropdown from '@/components/UserDropdown/UserDropdown';

import CadastroUsuario from './EdicaoUsuario';
import CadastroArmazem from './cadarm';
import CadastroTransportadora from './cadtra';
import RelUz from './Relatorios/RelUz';
import RelEnd from './Relatorios/RelEnd';
import RelRec  from './Relatorios/RelRec';
import RelUser from './Relatorios/RelUsers';
import RelCli from  './Relatorios/RelCli';
import RelTra from './Relatorios/RelTra';
import RelPro from './Relatorios/RelPro';
import RelFor from './Relatorios/RelFor';
import RelConf from './Relatorios/relconf';
import RelOs from './Relatorios/relos';
import RelOsItens from './Relatorios/RelOsItens';
import RelMissoes from './Relatorios/RelMissoes';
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
import CadAmarracao from './cadgpuse';
import CadTeste from './consulped';
import CadastroUz from './caduz';
import CadastroPedido from './cadpedi';
import CadastroVariacao from './cadvar';
import CadastroCliente from './cadcli';
import CadPerfil from './cadgpperf';
import CadZona from './cadzona';
import CadTpZona from './cadtpzona';
import CadPicking from './cadpicking';
import CadImpressaoEtiquetas from './cadimp';
import CadastroEtiqueta from './cadetiq';
import LibPed from './LibPedido';
import LibMissoes from './LibMissoes';
import TesteLogin from './testelogin';
import ImpressaoEtiquetas from './impressao';
import UsuarioXEtiqueta from './usuarioxetiqueta';
import BotaoOffcanvas from '@/components/Button/BotaoOffcanvas';
import SidebarMenu from '@/components/SidebarMenu/SidebarMenu';


export default function PainelPrincipal() {
  const [paginaAtual, setPaginaAtual] = useState('');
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
    } else if (opcao.startsWith('/')) {
      // Se for uma rota, extrai o nome da página
      const nomePagina = extrairPagina(opcao);
      setPaginaAtual(nomePagina);
    } else {
      setPaginaAtual(opcao);
    }
  };

  // Função para extrair o nome da página da rota
  function extrairPagina(href) {
    // Exemplo: '/cadastro/cadarm' => 'cadarm'
    const partes = href.split('/');
    return partes[partes.length - 1] || href;
  }

  const renderConteudo = () => {
    switch (paginaAtual) {
      case 'reluz': return <RelUz />;
      case 'relend': return <RelEnd />;
      case 'relrec': return <RelRec />;
      case 'consulta': return <ConsultaProduto />;
      case 'caduser': return <CadastroUsuario />;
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
      case 'cadgpuse': return <CadAmarracao />;
      case 'consulped': return <CadTeste />;
      case 'cadpedi': return <CadastroPedido />;
      case 'caduz': return <CadastroUz />;
      case 'cadvar': return <CadastroVariacao />;
      case 'cadcli': return <CadastroCliente />;
      case 'cadperf': return <CadPerfil />;
      case 'cadzona': return <CadZona />;
      case 'cadtpzona': return <CadTpZona />;
      case 'cadpicking': return <CadPicking />;
      case 'cadimp': return <CadImpressaoEtiquetas />;
      case 'relusuarios': return <RelUser />
      case 'relcli': return <RelCli />
      case 'reltra': return <RelTra />
      case 'relpro': return <RelPro />
      case 'relfor': return <RelFor/>
      case 'relconf': return <RelConf />
      case 'relmissoes': return <RelMissoes/>
      case 'relos': return <RelOs/>
      case 'relositens': return <RelOsItens/>
      case 'cadped': return <LibPed/>
      case 'libmissoes': return <LibMissoes/>
      case 'testelogin': return <TesteLogin/>
      case 'impressao': return <ImpressaoEtiquetas/>
      case 'cadimp': return <CadImpressaoEtiquetas/>;
      case 'cadetiq': return <CadastroEtiqueta/>;
      case 'cadgpperf': return <CadPerfil />;
      case 'usuarioxetiqueta': return <UsuarioXEtiqueta />;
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
              <div style={{ width: '100px',  padding: '0', height: '100vh', boxShadow: '2px 0 8px rgba(0,0,0,0.05)', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                <div>
                  <SidebarMenu onSelectPage={handleClick} />
                </div>
          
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
              <span  className={styles.hideOnMobile} style={{ fontWeight: 'bold', fontSize: '1.5rem' }}>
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
