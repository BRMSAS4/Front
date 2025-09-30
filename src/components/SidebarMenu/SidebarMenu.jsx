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
      { label: 'Cadastro Pedido', href: '/recebimento/cadpedi' },
      { label: 'Consulta Pedido', href: '/recebimento/consulped' },
      { label: 'Liberação de Pedido', href: '/recebimento/libped' },
  { label: 'Finalização Recebimento', href: '/recebimento/relrec' },
    ],
  },
  {
    id: 'offcanvasEstoque',
    imagem: '/local_est.png',
    titulo: 'Estoque',
    menuOpcoes: [
      { label: 'Cadastro Armazém', href: '/estoque/cadarm' },
      { label: 'Cadastro Uz', href: '/estoque/caduz' },
      { label: 'Cadastro Bloqueio Endereço', href: '/estoque/cadblo' },
      { label: 'Cadastro Tipo Endereço', href: '/estoque/cadtip' },
      { label: 'Cadastro Endereço', href: '/estoque/cadend' },
      { label: 'Cadastro Zona', href: '/estoque/cadzona' },
      { label: 'Cadastro Tipo Zona', href: '/estoque/cadtpzona' },
      { label: 'Cadastro Picking', href: '/estoque/cadpicking' },
  { label: 'Relatório Estoque', href: '/estoque/relend' },
  { label: 'Relatório Uz', href: '/estoque/reluz' },
    ],
  },
  {
    id: 'offcanvasMissoes',
    imagem: '/local_est.png',
    titulo: 'Missões',
    menuOpcoes: [
      { label: 'Liberação', href: '/missoes/libped' },
      { label: 'Conferência', href: '/missoes/relconf' },
      { label: 'Relatório Missões', href: '/missoes/relmissoes' },
        ],
  },
  {
    id: 'offcanvasCadastros',
    imagem: '/cad_emp.png',
    titulo: 'Cadastros',
    menuOpcoes: [
      { label: 'Empresa', href: '/cadastros/cademp' },
      { label: 'Filial', href: '/cadastros/cadfil' },
      { label: 'Cliente', href: '/cadastros/cadcli' },
      { label: 'Produto', href: '/cadastros/cadpro' },
      { label: 'Fornecedor', href: '/cadastros/cadfor' },
      { label: 'Transportadora', href: '/cadastros/cadtra' },
    ],
  },
  {
    id: 'offcanvasConsultas',
    imagem: '/os.png',
    titulo: 'OS',
    menuOpcoes: [
     { label: 'Relatório Conferência', href: '/os/relos' },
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
    ],
  },
  {
    id: 'offcanvasUsuarios',
    imagem: '/cad_user.png',
    titulo: 'Usuários',
    menuOpcoes: [
        { label: 'Cadastro Usuários', href: '/usuarios/caduser' },
        { label: 'Grupo-Usuários', href: '/usuarios/cadgpuse' },
        { label: 'Cadastro Perfil', href: '/usuarios/cadperfil' },
        { label: 'Amarração Grupo x Usuário', href: '/usuarios/cadgpperf' },
        { label: 'Amarração Perfil x Grupo', href: '/usuarios/cadperfis' },
        { label: 'Relatório Usuários', href: '/usuarios/relusuarios' },
        { label: 'Amarração Etiqueta', href: '/usuarios/usuarioxetiqueta' },
    ],
  },
  {
    id: 'offcanvasConferenia',
    imagem: '/separacao.png',
    titulo: 'Conferência',
    menuOpcoes: [
      { label: 'Impressão', href: '/conferencia/impressao' },
      { label: 'Cadastro Impressão', href: '/conferencia/cadimp' },
      { label: 'Cadastro Etiquetas', href: '/conferencia/cadetiq' },
      { label: 'Helper Impressão', href: '/conferencia/helperimp' },
    ],
  },
];

const SidebarMenu = ({ onSelectPage }) => {
  useEffect(() => {
    if (typeof window !== 'undefined') {
      import('bootstrap/dist/js/bootstrap.bundle.min.js');
    }
  }, []);

  return (
    <aside className={styles.sidebarMenu}>
      <img src="/logo2.jpg" alt="Logo" className={styles.logo} />
      {setores.map((setor) => (
        <BotaoOffcanvas
          key={setor.id}
          id={setor.id}
          imagem={setor.imagem}
          titulo={setor.titulo}
          menuOpcoes={setor.menuOpcoes.map((item) => ({
            label: item.label,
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