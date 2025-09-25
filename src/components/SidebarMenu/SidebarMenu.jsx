import React from 'react';
import BotaoOffcanvas from '../Button/BotaoOffcanvas';
import styles from './SidebarMenu.module.css';


// Estrutura de setores e rotinas do menu
const setores = [
  {
    id: 'offcanvasRecebimento',
    imagem: '/cad_arm.png',
    titulo: 'Recebimento',
    menuOpcoes: [
      { label: 'Cadastro Pedido', href: '/cadastro/cadpedi' },
      { label: 'Consulta Pedido', href: '/cadastro/consulped' },
      { label: 'Liberação de Pedido', href: '/cadastro/cadped' },
  { label: 'Finalização Recebimento', href: '/cadastro/Relatorios/relrec' },
    ],
  },
  {
    id: 'offcanvasEstoque',
    imagem: '/local_est.png',
    titulo: 'Estoque',
    menuOpcoes: [
      { label: 'Cadastro Armazém', href: '/cadastro/cadarm' },
      { label: 'Cadastro Uz', href: '/cadastro/caduz' },
      { label: 'Cadastro Bloqueio Endereço', href: '/cadastro/cadblo' },
      { label: 'Cadastro Tipo Endereço', href: '/cadastro/cadtip' },
      { label: 'Cadastro Endereço', href: '/cadastro/cadend' },
      { label: 'Cadastro Zona', href: '/cadastro/cadzona' },
      { label: 'Cadastro Tipo Zona', href: '/cadastro/cadtpzona' },
      { label: 'Cadastro Picking', href: '/cadastro/cadpicking' },
  { label: 'Relatório Estoque', href: '/cadastro/Relatorios/relend' },
  { label: 'Relatório Uz', href: '/cadastro/Relatorios/reluz' },
    ],
  },
  {
    id: 'offcanvasMissoes',
    imagem: '/local_est.png',
    titulo: 'Missões',
    menuOpcoes: [
      { label: 'Liberação Missões', href: '/cadastro/LibMissoes' },
      { label: 'Conferência', href: '/cadastro/Relatorios/relcon' },
      /*{ label: 'Teste Login', href: '/cadastro/testelogin' },*/
    { label: 'Relatório Missões', href: '/cadastro/Relatorios/relmissoes' },
        ],
  },
  {
    id: 'offcanvasCadastros',
    imagem: '/cad_emp.png',
    titulo: 'Cadastros',
    menuOpcoes: [
      { label: 'Empresa', href: '/cadastro/cademp' },
      { label: 'Filial', href: '/cadastro/cadfil' },
      { label: 'Cliente', href: '/cadastro/cadcli' },
      { label: 'Produto', href: '/cadastro/cadpro' },
      { label: 'Fornecedor', href: '/cadastro/cadfor' },
      { label: 'Transportadora', href: '/cadastro/cadtra' },
    ],
  },
  {
    id: 'offcanvasConsultas',
    imagem: '/lupa.png',
    titulo: 'OS',
    menuOpcoes: [
     { label: 'Relatório Conferência', href: '/cadastro/Relatorios/relos' },
     { label: 'Relatório OS', href: '/cadastro/Relatorios/relositens' },
    ],
  },
  {
    id: 'offcanvasRelatoriosGerais',
    imagem: '/lupa.png',
    titulo: 'Relatórios Gerais',
    menuOpcoes: [
  { label: 'Relatório Produtos', href: '/cadastro/Relatorios/relpro' },
  { label: 'Relatório Cliente', href: '/cadastro/Relatorios/relcli' },
  { label: 'Relatório Transportadora', href: '/cadastro/Relatorios/reltra' },
  { label: 'Relatório Fornecedores', href: '/cadastro/Relatorios/relfor' },
  { label: 'Relatório Usuários', href: '/cadastro/Relatorios/relusuarios' },
    ],
  },
  {
    id: 'offcanvasUsuarios',
    imagem: '/cad_user.png',
    titulo: 'Usuários',
    menuOpcoes: [
        { label: 'Cadastro Usuários', href: '/cadastro/caduser' },
        { label: 'Grupo-Usuários', href: '/cadastro/cadgpuse' },
        { label: 'Perfil-Usuários', href: '/cadastro/cadperfil' },
        { label: 'Amarração Grupo x Usuário', href: '/cadastro/cadgpperf' },
        { label: 'Amarração Perfil x Grupo', href: '/cadastro/cadperfis' },
        { label: 'Relatório Usuários', href: '/cadastro/Relatorios/relusuarios' },
        { label: 'Amarração Etiqueta', href: '/cadastro/usuarioxetiqueta' },
    ],
  },
  {
    id: 'offcanvasConferenia',
    imagem: '/',
    titulo: 'Conferência',
    menuOpcoes: [
      { label: 'Impressão', href: '/cadastro/impressao' },
      { label: 'Cadastro Impressão', href: '/cadastro/cadimp' },
      { label: 'Cadastro Etiquetas', href: '/cadastro/cadetiq' },
    ],
  },
];

const SidebarMenu = ({ onSelectPage }) => (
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

export default SidebarMenu;
