'use client';
//import 'bootstrap/dist/css/bootstrap.min.css';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { refreshTokenIfNeeded } from '@/services/auth';


import Head from 'next/head';
import styles from '@/styles/UserDropdown.module.css';
import UserDropdown from '@/components/UserDropdown/UserDropdown';
import empresaretorno from '../index';
import filialretorno from '../index';

import CadastroUsuario from '../usuarios/CadastroUsuario';
import CadastroArmazem from '../estoque/cadarm';
import CadastroTransportadora from '../cadastros/cadtra';
import RelUz from '../estoque/RelUz';
import RelRec  from '../recebimento/RelRec';
import RelUser from '../relgerais/RelUsers';
import RelCli from  '../relgerais/RelCli';
import RelTra from '../relgerais/RelTra';
import RelPro from '../relgerais/RelPro';
import RelFor from '../relgerais/RelFor';
import RelConf from '../missoes/RelConf';
import RelOs from '../os/RelOs';
import RelOsItens from '../os/RelOsItens';
import RelMissoes from '../missoes/RelMissoes';
import RelKardex from '../relgerais/RelKardex';
import RelPallet from '../relgerais/RelPallet';
import ReimpPackList from '../relgerais/ReimpPackList';
import InvPlano from '../estoque/invplano';
import ConsultaProduto from '../relgerais/RelPro';
import CadastroEmpresa from '../cadastros/cademp';
import CadastroFilial from '../cadastros/cadfil';
import CadastroProduto from '../cadastros/cadpro';
import CadastroFornecedor from '../cadastros/cadfor';
import CadastroBloqueioProduto from '../estoque/cadblo';
import CadastroTipo from '../estoque/cadtip';
import CadastroEndereco from '../estoque/cadend';
import CadastroPerfil from '../usuarios/cadperfil';
import CadastroPerfis from '../usuarios/cadperfis';
import CadAmarracao from '../usuarios/cadgpuse';
import CadastroUz from '../estoque/caduz';
import CadastroPedido from '../recebimento/cadpedi';
import CadastroCliente from '../cadastros/cadcli';
import CadPerfil from '../usuarios/cadgpperf';
import CadZona from '../estoque/cadzona';
import CadTpZona from '../estoque/cadtpzona';
import CadPicking from '../estoque/cadpicking';
import CadImpressaoEtiquetas from '../conferencia/cadimp';
import CadastroRua from '../estoque/cadrua';
import CadastroBloco from '../estoque/cadbloco';
import CadastroEnderecoNivel from '../estoque/cadendnivel';

import HelperImpConsulta from '../conferencia/helperimp';
import LibPed from '../missoes/libped';
import LibMissoes from '../missoes/LibMissoes';
import ImpressaoEtiquetas from '../conferencia/impressao';
//import AmarraEtiqueta from '../usuarios/usuarioxetiqueta';
import CadPalete from '../estoque/cadpalete';
import BotaoOffcanvas from '@/components/Button/BotaoOffcanvas';
import SidebarMenu  from '@/components/SidebarMenu/SidebarMenu';
import RelExpedicao from '../expedicao/consulexped';
import ConsultaImpressora from '../impressao/consimp';
import CadastroGrupoUsuario from '../usuarios/perfilgroup';
import RelZona from '../relgerais/RelZona';
import RelPicking from '../relgerais/RelPicking';
import CadastroEtiqueta from '../conferencia/cadetiq';
import AmarraEtiqueta from '../impressao/amarraetiq';
import RelatorioOrdemProd from '../recebimento/relop';
import ImportarInventario from '../inventario/impinventario';
import AmarraPickProd from '../estoque/amarrapickprod';
import RelEnd from '../estoque/RelEnd';
import Apa from '../estoque/headmapest';
//import { addNotification } from '@/components/Notificacao/notification';
//import RelTeste from '../relatorios/RelTeste'; // Certifique-se de que o caminho está correto

type Pagina =
  | 'headmapest'
  | 'reluz'
  | 'relend'
  | 'relrec'
  | 'consulta'
  | 'caduser'
  | 'cademp'
  | 'cadfil'
  | 'cadarm'
  | 'cadtra'
  | 'cadfor'
  | 'cadpro'
  | 'cadblo'
  | 'cadtip'
  | 'cadend'
  | 'cadperfil'
  | 'cadperfis'
  | 'cadgpuse'
  | 'consulped'
  | 'cadpedi'
  | 'caduz'
  | 'cadvar'
  | 'cadcli'
  | 'cadperf'
  | 'cadzona'
  | 'cadtpzona'
  | 'cadpicking'
  | 'cadimp'
  | 'cadbloco'
  | 'relusuarios'
  | 'relcli'
  | 'reltra'
  | 'relpro'
  | 'relfor'
  | 'relconf'
  | 'relmissoes'
  | 'relos'
  | 'relositens'
  | 'cadped'
  | 'libmissoes'
  | 'testelogin'
  | 'impressao'
  | 'cadetiq'
  | 'cadgpperf'
  | 'cadrua'
  | 'cadbloco'
  | 'libped'
  | 'helperimp'
  | 'consimp'
  | 'consulexped'
  | 'perfilgroup'
  | 'relzona'
  | 'cadpalete'
  | 'cadendnivel'
  | 'amarraetiq'
  | 'relop'
  | 'invplano'
  | 'notification'
  | 'impinventario'
  | 'relpallet'
  | 'relpicking'
  | 'relend'
  | 'relreimp'
  | 'amarrapickprod'
  | 'relkardex';

export default function PainelPrincipal() {
  const [paginaAtual, setPaginaAtual] = useState<Pagina>('');
  const router = useRouter();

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

  const handleClick = (opcao: string) => {
    if (opcao === 'Sair') {
      localStorage.clear();
      router.push('/');
    } else if (opcao.startsWith('/')) {
      const nomePagina = extrairPagina(opcao);
      setPaginaAtual(nomePagina as Pagina);
    } else {
      setPaginaAtual(opcao as Pagina);
    }
  };

  function extrairPagina(href: string): string {
    const partes = href.split('/');
    return partes[partes.length - 1] || href;
  }

  const renderConteudo = () => {
    switch (paginaAtual) {
      case 'reluz': return <RelUz />;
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
      case 'consulped': return <LibPed />;
      case 'cadpedi': return <CadastroPedido />;
      case 'caduz': return <CadastroUz />;
      case 'cadcli': return <CadastroCliente />;
      case 'cadperf': return <CadPerfil />;
      case 'cadzona': return <CadZona />;
      case 'cadtpzona': return <CadTpZona />;
      case 'cadpicking': return <CadPicking />;
      case 'cadimp': return <CadImpressaoEtiquetas />;
      case 'cadrua': return <CadastroRua />;
      case 'cadbloco': return <CadastroBloco />;
      case 'amarrapickprod': return <AmarraPickProd />;
      case 'relusuarios': return <RelUser />;
      case 'relcli': return <RelCli />;
      case 'reltra': return <RelTra />;
      case 'relpro': return <RelPro />;
      case 'relfor': return <RelFor />;
      case 'relconf': return <RelConf />;
      case 'relmissoes': return <RelMissoes />;
      case 'relos': return <RelOs />;
      case 'relositens': return <RelOsItens />;
      case 'invplano': return <InvPlano />;
      case 'cadped': return <CadastroPedido />;
      case 'relrec': return <RelRec />;
      case 'libped': return <LibPed />;
      case 'libmissoes': return <LibMissoes />;
      case 'impressao': return <ImpressaoEtiquetas />;
      case 'cadetiq': return <CadastroEtiqueta />;
      case 'cadgpperf': return <CadPerfil />;
      case 'helperimp': return <HelperImpConsulta />;
      //case 'usuarioxetiqueta': return <AmarraEtiqueta />;
      case 'headmapest': return <Apa />;
      case 'amarraetiq': return <AmarraEtiqueta />;
      case 'perfilgroup': return <CadastroGrupoUsuario />;
      case 'consulexped': return <RelExpedicao />;
      case 'relop': return <RelatorioOrdemProd />;
      case 'cadpalete': return <CadPalete />;
      case 'impinventario': return <ImportarInventario />;
      case 'relzona': return <RelZona />;
      case 'relkardex': return <RelKardex />;
      case 'relpallet': return <RelPallet />;
      case 'relpicking': return <RelPicking />;
      case 'relreimp': return <ReimpPackList />;
      case 'relend': return <RelEnd endpoint="/api/missoes/" />;
     // case 'relend': return <RelEnd />;
      case 'cadendnivel': return <CadastroEnderecoNivel />;
      default: {undefined};
    }
  };
  
  return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
        <title>BRMS WMS</title>
      </Head>

      <div style={{
        height: '100vh',
        display: 'flex',
        color: '#rgba(15, 15, 15, 1)'
      }}>
        {/* Sidebar */}
        <div style={{
          width: '100px',
          padding: '0',
          height: '100vh',
          boxShadow: '2px 0 8px rgba(0,0,0,0.05)',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between'
        }}>
          <div>
            <SidebarMenu onSelectPage={handleClick} />
          </div>
        </div>

        {/* Área principal */}
        <div style={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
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
              <span className={styles.hideOnMobile} style={{ fontWeight: 'bold', fontSize: '1.5rem' }}>
                BR Motorsport
              </span>
            </div>
            <UserDropdown />
          </div>

          {/* Conteúdo */}
          <div style={{
            flexGrow: 1,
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
