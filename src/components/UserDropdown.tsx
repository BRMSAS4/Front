import { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext'; // import do seu contexto
import styles from './UserDropdown.module.css';

export default function UserDropdown() {
  const [open, setOpen] = useState(false);
  const { tema } = useTheme();
  const isEscuro = tema === 'escuro';

  const toggleDropdown = () => setOpen(!open);

  // Classe para o dropdown, alternando conforme tema
  const dropdownClassName = isEscuro ? styles.dropdown : styles.dropdownLight;

  // Classe para o botão, alternando conforme tema
  const buttonClassName = isEscuro ? styles.button : styles.buttonLight;

  return (
    <div className={styles.container}>
      <button className={buttonClassName} onClick={toggleDropdown}>
        <img
          src="/user.png"
          alt="Avatar"
          className={styles.avatar}
        />
        <span className={styles.name}>NOME DO CARINHA</span>
        <span className={styles.arrow}>▼</span>
      </button>

      {open && (
        <div className={dropdownClassName}>
          <a href="#" className={styles.item}>Visualizar Perfil</a>
          <a href="#" className={styles.item}>
            Acessos
            <span className={styles.dot}></span>
          </a>
          <a href="/" className={styles.item}>Log Out</a>
        </div>
      )}
    </div>
  );
}
