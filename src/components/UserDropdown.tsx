import { useState } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import styles from './UserDropdown.module.css';

export default function UserDropdown() {

  const [open, setOpen] = useState(false);
  const { tema } = useTheme();
  const isEscuro = tema === 'escuro';

  const toggleDropdown = () => setOpen(!open);

  const dropdownClassName = isEscuro ? styles.dropdown : styles.dropdownLight;
  const buttonClassName = isEscuro ? styles.button : styles.buttonLight;

  // Exemplo fixo ( localStorage ou props)
  //const empresa = localStorage.getItem('empresa') || '001';
  //const filial = localStorage.getItem('filial') || '01';

  return (
    <div className={styles.container} style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
      
      {/* Empresa e Filial Exibição */}
      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
        <span style={{ fontWeight: 'bold' }}>Empresa:</span>
        <div style={{
          padding: '0.4rem 0.8rem',
          borderRadius: '0.5rem',
          backgroundColor: isEscuro ? '#1a1a1a' : '#f0f0f0',
          border: '1px solid #3f3f46',
          minWidth: '80px',
        }}>
          {/*{empresa}*/}
          teste
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }}>
        <span style={{ fontWeight: 'bold' }}>Filial:</span>
        <div style={{
          padding: '0.4rem 0.8rem',
          borderRadius: '0.5rem',
          backgroundColor: isEscuro ? '#1a1a1a' : '#f0f0f0',
          border: '1px solid #3f3f46',
          minWidth: '60px',
        }}>
          {/*{filial}*/}
          teste2
        </div>
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: '0.50rem', fontSize: '0.85rem' }}>              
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
  );
}
