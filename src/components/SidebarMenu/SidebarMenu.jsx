import React, { useEffect } from 'react';
import BotaoOffcanvas from '../Button/BotaoOffcanvas';
import styles from './SidebarMenu.module.css';
import 'bootstrap/dist/css/bootstrap.min.css';

// Estrutura de setores e rotinas do menu
const setores = [
  {
    id: 'offcanvasRecebimento',
    imagem: '/cad_arm.png',
    titulo: 'Recebimento',
    menuOpcoes: [
      //{ label: 'Cadastro Pedido', href: '/recebimento/cadpedi' },
      { label: 'Consulta Nota Fiscal', href: '/recebimento/consulped' },
      { label: 'Finalização Recebimento', href: '/recebimento/relrec' },
      { label: 'Relatório Ordem Produção', href: '/recebimento/relop' },
    ],
  },
  {
    id: 'offcanvasEstoque',
    imagem: '/local_est.png',
    titulo: 'Estoque',
    menuOpcoes: [
      { label: 'HeadMap Estoque', href: '/estoque/teste' },
      { label: 'Cadastro Armazém', href: '/estoque/cadarm' },
      { label: 'Cadastro Uz', href: '/estoque/caduz' },
      { label: 'Bloqueio Endereço', href: '/estoque/cadblo' },
      { label: 'Cadastro Tipo Endereço', href: '/estoque/cadtip' },
      { label: 'Cadastro Endereço', href: '/estoque/cadend' },
      { label: 'Cadastro Zona', href: '/estoque/cadzona' },
      { label: 'Cadastro Tipo Zona', href: '/estoque/cadtpzona' },
      { label: 'Cadastro Picking', href: '/estoque/cadpicking' },
      { label: 'Cadastro Palete', href: '/estoque/cadpalete' },
  { label: 'Relatório Estoque', href: '/estoque/relend' },
  
    ],
  },
  {
    id: 'offcanvasMissoes',
    imagem: '/local_est.png',
    titulo: 'Missões',
    menuOpcoes: [
      //{ label: 'Liberação', href: '/missoes/libped' },
      //{ label: 'Conferência', href: '/missoes/relconf' },
      { label: 'Consulta e Atribuição', href: '/missoes/relmissoes' },
      { label: 'Liberação de Pedido', href: '/recebimento/libped' },
        ],
  },
  {
    id: 'offcanvasConsultas',
    imagem: '/os.png',
    titulo: 'OS',
    menuOpcoes: [
     { label: 'Relatório Conferência-Volumes', href: '/os/relos' },
     { label: 'Relatório OS', href: '/os/relositens' },
    ],
  },
  {
    id: 'offcanvasRelatoriosGerais',
    imagem: '/relatorio.png',
    titulo: 'Relatórios Gerais',
    menuOpcoes: [
  { label: 'Relatório Produtos', href: '/relgerais/relpro' },
  { label: 'Relatório Cliente', href: '/relgerais/relcli' },
  { label: 'Relatório Transportadora', href: '/relgerais/reltra' },
  { label: 'Relatório Fornecedores', href: '/relgerais/relfor' },
  { label: 'Relatório Usuários', href: '/usuarios/relusuarios' },
  { label: 'Relatório Zona', href: '/relgerais/relzona' },
  { label: 'Relatório Uz', href: '/estoque/reluz' },
  { label: 'Relatório Pallet', href: '/relgerais/relpallet' },
  { label: 'Kardex', href: '/estoque/relkardex' },
    ],
  },
  {
    id: 'offcanvasUsuarios',
    imagem: '/cad_user.png',
    titulo: 'Usuários',
    menuOpcoes: [
        { label: 'Cadastro Usuários', href: '/usuarios/caduser' },
        { label: 'Cadastro Perfil', href: '/usuarios/cadperfil' },
        //{ label: 'Cadastro Grupo', href: '/usuarios/perfilgroup' },//perfil-group/

        { label: 'Amarrar Perfil > Grupo', href: '/usuarios/cadgpuse' },
        { label: 'Amarração Grupo > Usuario', href: '/usuarios/cadgpperf' },
        //{ label: 'Amarração Perfil x Grupo', href: '/usuarios/cadperfis' },/perfil-group/
        
        { label: 'Relatório Usuários', href: '/usuarios/relusuarios' },
        { label: 'Amarração Etiqueta', href: '/usuarios/usuarioxetiqueta' },
    ],
  },
  {
    id: 'offcanvasImpressao',
    imagem: '/imp_2.png',
    titulo: 'Impressao',
    menuOpcoes: [
      //{ label: 'Impressão', href: '/conferencia/impressao' },
      { label: 'Cadastro Impressora', href: '/conferencia/cadimp' },
      { label: 'Cadastro Etiquetas', href: '/conferencia/cadetiq' },
      { label: 'Amarração ImpXUser', href: '/conferencia/amarraetiq' },
      { label: 'Helper Impressão', href: '/conferencia/helperimp' },
      { label: 'Consulta Impressora', href: '/conferencia/consimp' },
    ],
  },
  {
    id: 'offcanvasExpedicao',
    imagem: '/expedicao.png',
    titulo: 'Expedição',
    menuOpcoes: [
      { label: 'Consulta Expedição', href: '/conferencia/consulexped' },

    ],
  },
   {
    id: 'offcanvasInventario',
    imagem: '/contagem.png',
    titulo: 'Inventário',
    menuOpcoes: [
      { label: 'Importação Inventário', href: '/inventario/impinventario' },
    ],
  },
];

const calcularQuantidadeTotal = (menuOpcoes) => {
  const totalPorBlocoENivel = {};

  menuOpcoes.forEach((setor) => {
    setor.menuOpcoes.forEach((item) => {
      const bloco = setor.titulo;
      const nivel = item.label;

      if (!totalPorBlocoENivel[bloco]) {
        totalPorBlocoENivel[bloco] = {};
      }

      if (!totalPorBlocoENivel[bloco][nivel]) {
        totalPorBlocoENivel[bloco][nivel] = 0;
      }

      totalPorBlocoENivel[bloco][nivel] += 1; // Incrementa a quantidade
    });
  });

  return totalPorBlocoENivel;
};

const SidebarMenu = ({ onSelectPage }) => {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      import('bootstrap/dist/js/bootstrap.bundle.min.js');
    }
  }, []);

  const totalPorBlocoENivel = calcularQuantidadeTotal(setores);

  return (
    <aside className={styles.sidebarMenu}>
      <img src="/logo2.jpg" alt="Logo" className={styles.logo} />
      {setores.map((setor) => (
        <BotaoOffcanvas
          key={setor.id}
          id={setor.id}
          imagem={setor.imagem}
          titulo={setor.titulo}
          menuOpcoes={setor.menuOpcoes.map((item, index) => ({
            label: (
              <div>
                <span className="d-flex justify-content-between align-items-center">
                  {item.label}
                </span>
                <span
                  style={{
                    display: 'block',
                    fontSize: '0.8rem',
                    color: '#555',
                    marginTop: '4px',
                  }}
                >
                 {/*Total: {Object.values(totalPorBlocoENivel[setor.titulo] || {}).reduce((a, b) => a + b, 0)}*/}
                </span>
              </div>
            ),
            onClick: () => {
              if (onSelectPage) {
                onSelectPage(item.href);
              }
            },
          }))}
        />
      ))}
      <button
        className={styles.sairBtn}
        onClick={() => { window.location.href = '/'; }}
        style={{ marginTop: 'auto', width: '100%', padding: '6px 0', fontSize: '0.8rem', background: '#fff', border: '1px solid #d32f2f', color: '#d32f2f', borderRadius: '6px', cursor: 'pointer' }}
      >
        Sair
      </button>
    </aside>
  );
};

export default SidebarMenu;