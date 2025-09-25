'use client';
import React, { useState, useEffect } from 'react';

interface Grupo {
  id: number;
  codigo: string;
  descricao: string;
}

interface Props {
  grupos: Grupo[];
  selecionados: number[];
  onSave: (selecionados: number[]) => void;
  onClose: () => void;
  show: boolean;
}

export default function ModalSelecaoGrupos({ grupos, selecionados: selecionadosProps, onSave, onClose, show }: Props) {
  const [selecionados, setSelecionados] = useState<number[]>(selecionadosProps || []);
  const [disponiveis, setDisponiveis] = useState<Grupo[]>([]);
  const [filtro, setFiltro] = useState('');

  useEffect(() => {
    setSelecionados(selecionadosProps || []);
  }, [selecionadosProps, show]);

  useEffect(() => {
    if (!Array.isArray(grupos)) {
      setDisponiveis([]);
      return;
    }
    const idsSelecionados = new Set(selecionados);
    setDisponiveis(grupos.filter(g => !idsSelecionados.has(g.id)));
  }, [grupos, selecionados]);

  const moverParaSelecionados = () => {
    const select = document.getElementById('lista-disponiveis') as HTMLSelectElement;
    if (!select) return;
    const novosSelecionados = [...selecionados];
    Array.from(select.selectedOptions).forEach(option => {
      const id = Number(option.value);
      if (!novosSelecionados.includes(id)) novosSelecionados.push(id);
    });
    setSelecionados(novosSelecionados);
  };

  const moverParaDisponiveis = () => {
    const select = document.getElementById('lista-selecionados') as HTMLSelectElement;
    if (!select) return;
    const removerIds = Array.from(select.selectedOptions).map(option => Number(option.value));
    setSelecionados(selecionados.filter(id => !removerIds.includes(id)));
  };

  const disponiveisFiltrados = disponiveis.filter(g =>
    g.codigo.toLowerCase().includes(filtro.toLowerCase()) || g.descricao.toLowerCase().includes(filtro.toLowerCase())
  );

  const adicionarSelecionado = (id: number) => {
  if (!selecionados.includes(id)) {
    setSelecionados([...selecionados, id]);
  }
  };

  const removerSelecionado = (id: number) => {
    setSelecionados(selecionados.filter(sid => sid !== id));
  };

  return (
    <>
      {/* Janela modal */}
      <div style={{ ...styles.modal, position: 'relative', width: '100%', maxWidth: 600, marginTop: 8,border: '2px solid #a1bbd8' }}>
        {/* Conteúdo como antes */}
        <div style={{ display: 'flex', gap: '1rem' }}>
          <div style={{ flex: 1 }}>
            <label><strong>Disponíveis</strong></label>
            <input
              type="text"
              placeholder="Filtrar..."
              value={filtro}
              onChange={e => setFiltro(e.target.value)}
              style={styles.input}
            />
            <select
              id="lista-disponiveis"
              multiple
              size={10}
              style={{ ...styles.select, border: '2px solid black' }}
              onDoubleClick={e => {
                const target = e.target as HTMLOptionElement;
                if (target && target.value) {
                  adicionarSelecionado(Number(target.value));
                }
              }}
            >
              {disponiveisFiltrados.map(g => (
                <option key={g.id} value={g.id}>
                  {g.codigo} - {g.descricao}
                </option>
              ))}
            </select>
          </div>

          <div style={styles.buttonsContainer}>
            <button onClick={moverParaSelecionados} style={styles.button}>&gt;&gt;</button>
            <button onClick={moverParaDisponiveis} style={styles.button}>&lt;&lt;</button>
          </div>

          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <label style={{ alignSelf: 'flex-start' }}><strong>Selecionados</strong></label>
            <input
              type="text"
              placeholder="Filtrar selecionados..."
              onChange={e => {
                const filtroSelecionados = e.target.value.toLowerCase();
                const select = document.getElementById('lista-selecionados') as HTMLSelectElement;
                if (select) {
                  Array.from(select.options).forEach(option => {
                    const texto = option.textContent || '';
                    option.style.display = texto.toLowerCase().includes(filtroSelecionados) ? '' : 'none';
                  });
                }
              }}
              style={{ ...styles.input, border: '', marginBottom: '8px' }}
            />
            <select
              id="lista-selecionados"
              multiple
              size={10}
              style={{ ...styles.select, border: '2px solid black' }}
              onClick={e => {
                const target = e.target as HTMLOptionElement;
                if (target && target.value) {
                  removerSelecionado(Number(target.value));
                }
              }}
            >
              {selecionados
                .map(id => grupos.find(g => g.id === id))
                .filter(Boolean)
                .map(g => (
                  <option key={g!.id} value={g!.id}>
                    {g!.codigo} - {g!.descricao}
                  </option>
                ))}
            </select>
          </div>
        </div>

        <div style={{ marginTop: 20, textAlign: 'right' }}>
          {/*<button onClick={onClose} style={{ marginRight: 8 }}>Cancelar</button>
          <button onClick={() => onSave(selecionados)}>Salvar</button>*/}
        </div>
      </div>
    </>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  overlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.5)',
    zIndex: 1000,
  },
  modal: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 8,
    width: '100%', 
    boxShadow: '0 2px 10px rgba(0,0,0,0.3)',
    marginTop: 8, 
  },

  input: {
    width: '100%',
    padding: 6,
    marginBottom: 8,
    boxSizing: 'border-box',
  },
  select: {
    width: '100%',
    height: 200,
    boxSizing: 'border-box',
  },
  buttonsContainer: {
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    gap: 8,
  },
  button: {
    padding: '6px 12px',
    cursor: 'pointer',
  },
};
