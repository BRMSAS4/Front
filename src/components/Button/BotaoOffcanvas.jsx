'use client';
import React from 'react';
import Link from 'next/link';
import styles from '@/styles/UserDropdown.module.css';

export default function BotaoOffcanvas({
  id,
  imagem,
  titulo,
  menuOpcoes = [],
}) {
  return (
    <div className={styles.menuBotao} style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center', marginBottom: '1rem' }}>
      <a
       // className="btn btn-light"
        role="button"
        data-bs-toggle="offcanvas"
        data-bs-target={`#${id}`}
      >
        <img
          src={imagem}
          alt="Ícone"
          style={{
            width: '40%',
            borderRadius: '0.6rem',
            margin: '0 auto',
          }}
        />
        <figcaption style={{ fontSize: '0.8rem', }}>{titulo}</figcaption>
      </a>

      <div
        className="offcanvas offcanvas-start"
        tabIndex={-1}
        id={id}
        aria-labelledby={`${id}Label`}
      >
        <div className="offcanvas-header">
          <h5 className="offcanvas-title" id={`${id}Label`}>
            {titulo}
          </h5>
          <button
            type="button"
            className="btn-close text-reset"
            data-bs-dismiss="offcanvas"
            aria-label="Close"
          ></button>
        </div>

          <div className="offcanvas-body" >

              <ul className="list-group"> {/*lista nn ordenada */}

                {menuOpcoes.map((item, idx) => (
                  <li key={idx} className="list-group-item p-2">{/*className={styles.hideOnMobile}*/}  {/*lista de itens*/}
                    <button
                      type="button"
                      //className="btn btn-outline-white alert-link text-start p-0 "
                      //className={styles.botaoLinkhover}
                      className={styles.botaoLink} 
                      style={{ textDecoration: 'none', fontWeight: 'bold', hover:'black' }}
                      onClick={() => {
                        item.onClick?.();
                        document.querySelector(`#${id} .btn-close`)?.click();
                      }}
                    >
                      {item.label}
                    </button>
                  </li>
                ))}
              </ul>
          </div>
        </div>
      </div>
  );
}
