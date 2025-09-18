'use client';
import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface UserContextProps {
  empresaSelecionada: string;
  filialSelecionada: string;
  setEmpresaSelecionada: (empresa: string) => void;
  setFilialSelecionada: (filial: string) => void;
}

const UserContext = createContext<UserContextProps | undefined>(undefined);

export const UserProvider = ({ children }: { children: ReactNode }) => {
  const [empresaSelecionada, setEmpresaSelecionadaState] = useState('');
  const [filialSelecionada, setFilialSelecionadaState] = useState('');

  // Inicializa com dados do localStorage
  useEffect(() => {
    const empresa = localStorage.getItem('empresaSelecionada');
    const filial = localStorage.getItem('filialSelecionada');
    if (empresa) setEmpresaSelecionadaState(empresa);
    if (filial) setFilialSelecionadaState(filial);
  }, []);

  // Atualiza localStorage
  const setEmpresaSelecionada = (empresa: string) => {
    setEmpresaSelecionadaState(empresa);
    localStorage.setItem('empresaSelecionada', empresa);
  };

  const setFilialSelecionada = (filial: string) => {
    setFilialSelecionadaState(filial);
    localStorage.setItem('filialSelecionada', filial);
  };

  return (
    <UserContext.Provider
      value={{
        empresaSelecionada,
        filialSelecionada,
        setEmpresaSelecionada,
        setFilialSelecionada,
      }}
    >
      {children}
    </UserContext.Provider>
  );
};

export const useUserContext = () => {
  const context = useContext(UserContext);
  if (!context) {
    throw new Error('useUserContext deve ser usado dentro de UserProvider');
  }
  return context;
};
