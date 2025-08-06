'use client';
import React from 'react';
import Head from 'next/head';

export default function BotaoOffcanvas({
  id,
  imagem,
  titulo,
  menuOpcoes = [],
}) {
  return (
  
    <div style={{
        display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
      <a
          className="btn btn-light"
          role="button"
          data-bs-toggle="offcanvas"
          data-bs-target={`#${id}`}
      >   
        <img src={imagem } alt="Ícone" style={{ width: '50%', borderRadius: '0.5rem', margin: '0 auto' }} />
        <figcaption style={{ fontSize: '0.8rem', color: 'black' }}>{titulo}</figcaption>
      </a>
      <div className="offcanvas offcanvas-start" tabIndex="-1" id={id} aria-labelledby={`${id}Label`}>
        <div className="offcanvas-header">
          <h5 className="offcanvas-title" id={`${id}Label`}>{titulo}</h5>
          <button type="button" className="btn-close text-reset" data-bs-dismiss="offcanvas" aria-label="Close"></button>
        </div>
        <div className="offcanvas-body">
          <div className="dropdown mt-3">
            <button className="btn btn-secondary dropdown-toggle" type="button" data-bs-toggle="dropdown">
              Opções
            </button>
            <ul className="dropdown-menu">
              {menuOpcoes.map((item, idx) => (
                <li key={idx}>
                  <button
                    className="dropdown-item"
                    onClick={() => {
                      if (item.onClick) item.onClick();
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
    </div>
  );
}
