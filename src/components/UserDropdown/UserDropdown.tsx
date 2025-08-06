import { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import styles from '@/styles/UserDropdown.module.css'; // Certifique-se de que o caminho está correto
import Head from 'next/head';

export default function UserDropdown() {

  const [open, setOpen] = useState(false);
  const { tema } = useTheme();
  {/*const isEscuro = tema === 'escuro';*/}

  const toggleDropdown = () => setOpen(!open);

  {/*const dropdownClassName = isEscuro ? styles.dropdown : styles.dropdownLight;*/}
  {/*const buttonClassName = isEscuro ? styles.button : styles.buttonLight;*/}

  const dropdownClassName = styles.dropdown;
  const buttonClassName = styles.button;

  // Exemplo fixo ( localStorage ou props)
  //const empresa = localStorage.getItem('empresa') || '001';
  //const filial = localStorage.getItem('filial') || '01';

 return (
    <>
      <Head>
        <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      </Head>
      <div className={styles.container}>
        {/* Empresa e Filial Exibição */}
        <div className={styles.infoBox}>
          <span className={styles.label}>Empresa:</span>
          <div className={styles.valueBox}>teste</div>
        </div>

        <div className={styles.infoBox}>
          <span className={styles.label}>Filial:</span>
          <div className={styles.valueBox}>teste2</div>
        </div>

        <div className={styles.notifyBox}>
          <a href='#'>
            <img src="/bell.svg" alt="Notificações" className={styles.avatar} />
          </a>
        </div>

        {/* Botão Dropdown */}
        <button className={buttonClassName} onClick={toggleDropdown}>
          <img src="/user.png" alt="Avatar" className={styles.avatar} />
          <span className={styles.name}>NOME DO CARINHA</span>
          <span className={styles.arrow}>▼</span>
        </button>

        {open && (
          <div className={dropdownClassName}>
            <a href="#" className={styles.item}>Visualizar Perfil</a>
            <a href="#" className={styles.item}>Acessos</a>
            <a href="/" className={styles.item}>Log Out</a>
          </div>
        )}
      </div>
    </>
  );
}