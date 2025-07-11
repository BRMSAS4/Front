'use client';
import { createContext, useContext, useEffect, useState } from 'react';

type Tema = 'claro' | 'escuro';

interface ThemeContextType {
  tema: Tema;
  alternarTema: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider = ({ children }: { children: React.ReactNode }) => {
  const [tema, setTema] = useState<Tema>('escuro');

  useEffect(() => {
    const temaSalvo = localStorage.getItem('tema') as Tema;
    if (temaSalvo === 'claro' || temaSalvo === 'escuro') {
      setTema(temaSalvo);
    }
  }, []);

  const alternarTema = () => {
    const novoTema = tema === 'escuro' ? 'claro' : 'escuro';
    setTema(novoTema);
    localStorage.setItem('tema', novoTema);
  };

  return (
    <ThemeContext.Provider value={{ tema, alternarTema }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme deve ser usado dentro de ThemeProvider');
  }
  return context;
};
