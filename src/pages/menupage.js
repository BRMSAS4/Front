'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from "@/utils/auth";
import { useLoginPage } from '/';
import CadastroUsuario from './CadastroUsuario';
import CadastroArmazem from './cadarm';
import CadastroTransportadora from './cadtra';
import Relatorio from './Relatorio';
import ConsultaProduto from './consulta';
import CadastroEmpresa from './cademp';
import CadastroFilial from './cadfil';
import CadastroProduto from './cadpro';
import CadastroFornecedor from './cadfor';
import CadastroBloqueioProduto from './cadblo';
import CadastroTipo from './cadtip';
import CadastroEndereco from './cadend';
import CadastroPerfil from './cadperfil';
import CadastroPerfis from './cadperfis';
import UserDropdown from '@/components/UserDropdown';


export default function PainelPrincipal() {
  const [paginaAtual, setPaginaAtual] = useState('relatorio');
  const { tema } = useTheme();
  const isEscuro = tema === 'escuro';
  const router = useRouter();
  //const { UserDropdown } = UserDropdown();

  const handleClick = (opcao) => {
    if (opcao === 'Sair') {
      localStorage.clear();
      router.push('/'); // redireciona para a página de login
    } else {
      // qualquer outra lógica para outras opções
      setPaginaAtual(opcao);
    }
  };

  //✅ Verifica o token na primeira renderização
  useEffect(() => {
      const validarToken = async () => {
      const token = await refreshTokenIfNeeded();

      if (!token) {
        alert("Sessão expirada ou não autenticada. Faça login novamente.");
        router.push('/'); // redireciona para o login
      }
    };

  validarToken();
  }, [router]);//teste token 

  useEffect(() => {
  const intervalo = setInterval(() => {
    refreshTokenIfNeeded();
  }, 25 * 60 * 1000); // a cada 25 minutos

  return () => clearInterval(intervalo);
  }, []);



  const renderConteudo = () => {
    switch (paginaAtual) {
      case 'relatorio': return <Relatorio />;
      case 'consulta': return <ConsultaProduto />;
      case 'cadastroUsuario': return <CadastroUsuario />;
      case 'cademp': return <CadastroEmpresa />;
      case 'cadfil': return <CadastroFilial />;
      case 'cadarm': return <CadastroArmazem />;
      case 'cadtra': return <CadastroTransportadora />;
      case 'cadfor': return <CadastroFornecedor />;
      case 'cadpro': return <CadastroProduto />;
      case 'cadblo': return <CadastroBloqueioProduto />;
      case 'cadtip': return <CadastroTipo />;
      case 'cadend': return <CadastroEndereco />;
      case 'cadperfil': return <CadastroPerfil />;
      case 'cadperfis': return <CadastroPerfis />;
      default: return <p>Selecione uma opção no menu.</p>;
    }
  };

 
  return (
    
    <div style={{
      minHeight: '100vh',
      backgroundColor: isEscuro ? 'black' : '#f0f0f0',
      display: 'flex',
      color: isEscuro ? '#f0f0f0' : '#1a1a1a',
    }}>

      {/* Sidebar */}
      <div style={{
        width: '80px',
        backgroundColor: isEscuro ? '#1a1a1a' : '#ffffff',
        borderRadius: '1rem',
        boxShadow: isEscuro ? '0 0 10px rgb(255, 255, 255)' : '0 0 10px rgba(0, 0, 0, 0.1)',
        padding: '1rem 0.5rem',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'space-between'
      }}>
        {/* Topo: logo + ícones */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', alignItems: 'center' }}>
          <img src="/logo.jpeg" alt="Logo" style={{ width: '70px', borderRadius: '0.5rem' }} />

          <button onClick={() => setPaginaAtual('consulta')} title="Consulta"
            style={{
              backgroundColor: paginaAtual === 'consulta' ? '#22c55e' : '#f0f0f0',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.5rem',
              color: isEscuro ? '#22c55e' : '#000',
              fontSize: '1.5rem',
              cursor: 'pointer'
            }}>       

            <img src="/lupa.png" alt="Logo"
            
            style={{ width: '110%', borderRadius: '0.5rem', margin: '0 auto' }}  />
         </button>

          <button onClick={() => setPaginaAtual('relatorio')} title="Relatório"
            style={{
              backgroundColor: paginaAtual === 'relatorio' ? '#22c55e' : '#f0f0f0',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.5rem',
              color: isEscuro ? '#22c55e' : '#000',
              fontSize: '1.5rem',
              cursor: 'pointer'
            }}>         
              <img src="/rel.jpeg" alt="Logo" style={{ width: '50%', borderRadius: '0.5rem', margin: '0 auto' }} />
         </button>

          <button onClick={() => setPaginaAtual('cadastroUsuario')} title="Cadastro de Usuario"
            style={{
              backgroundColor: paginaAtual === 'cadastroUsuario' ? '#22c55e' : '#f0f0f0',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.5rem',
              color: isEscuro ? '#22c55e' : '#000',
              fontSize: '1.5rem',
              cursor: 'pointer'
            }}>         
              <img src="/cad_user.png" alt="Logo" style={{ width: '50%', borderRadius: '0.5rem', margin: '0 auto' }} />
         </button>
          
          <button onClick={() => setPaginaAtual('cadperfil')} title="Cadastro Perfil"
            style={{
              backgroundColor: paginaAtual === 'cadperfil' ? '#22c55e' : '#f0f0f0',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.5rem',
              color: isEscuro ? '#22c55e' : '#000',
              fontSize: '1.5rem',
              cursor: 'pointer'
            }}>         
              <img src="/cad_perfil.png" alt="Logo" style={{ width: '50%', borderRadius: '0.5rem', margin: '0 auto' }} />
         </button>

        <button onClick={() => setPaginaAtual('cadperfis')} title="Cadastro Perfis"
            style={{
              backgroundColor: paginaAtual === 'cadpefis' ? '#22c55e' : '#f0f0f0',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.5rem',
              color: isEscuro ? '#22c55e' : '#000',
              fontSize: '1.5rem',
              cursor: 'pointer'
            }}>         
              <img src="/cad_perfis.png" alt="Logo" style={{ width: '50%', borderRadius: '0.5rem', margin: '0 auto' }} />
         </button>

          <button onClick={() => setPaginaAtual('cademp')} title="Cadastro de Empresa"
            style={{
              backgroundColor: paginaAtual === 'cademp' ? '#22c55e' : '#f0f0f0',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.5rem',
              color: isEscuro ? '#22c55e' : '#000',
              fontSize: '1.5rem',
              cursor: 'pointer'
            }}>         
              <img src="/cad_emp.png" alt="Logo" style={{ width: '50%', borderRadius: '0.5rem', margin: '0 auto' }} />
         </button>

          <button onClick={() => setPaginaAtual('cadfil')} title="Cadastro de Filial"
            style={{
              backgroundColor: paginaAtual === 'cadfil' ? '#22c55e' : '#f0f0f0',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.5rem',
              color: isEscuro ? '#22c55e' : '#000',
              fontSize: '1.5rem',
              cursor: 'pointer'
            }}>         
              <img src="/rel.jpeg" alt="Logo" style={{ width: '50%', borderRadius: '0.5rem', margin: '0 auto' }} />
         </button>

        <button onClick={() => setPaginaAtual('cadarm')} title="Cadastro de Armazem"
            style={{
              backgroundColor: paginaAtual === 'cadarm' ? '#22c55e' : '#f0f0f0',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.5rem',
              color: isEscuro ? '#22c55e' : '#000',
              fontSize: '1.5rem',
              cursor: 'pointer'
            }}>         
              <img src="/cad_arm.png" alt="Logo" style={{ width: '50%', borderRadius: '0.5rem', margin: '0 auto' }} />
         </button>

        <button onClick={() => setPaginaAtual('cadtra')} title="Cadastro de Transportadora"
            style={{
              backgroundColor: paginaAtual === 'cadtra' ? '#22c55e' : '#f0f0f0',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.5rem',
              color: isEscuro ? '#22c55e' : '#000',
              fontSize: '1.5rem',
              cursor: 'pointer'
            }}>         
              <img src="/cad_tra.png" alt="Logo" style={{ width: '50%', borderRadius: '0.5rem', margin: '0 auto' }} />
         </button>
                <button onClick={() => setPaginaAtual('cadfor')} title="Cadastro Fornecedor"
            style={{
              backgroundColor: paginaAtual === 'cadfor' ? '#22c55e' : '#f0f0f0',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.5rem',
              color: isEscuro ? '#22c55e' : '#000',
              fontSize: '1.5rem',
              cursor: 'pointer'
            }}>         
              <img src="/cad_for.png" alt="Logo" style={{ width: '50%', borderRadius: '0.5rem', margin: '0 auto' }} />
         </button>

        <button onClick={() => setPaginaAtual('cadpro')} title="Cadastro de Produto"
            style={{
              backgroundColor: paginaAtual === 'cadpro' ? '#22c55e' : '#f0f0f0',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.5rem',
              color: isEscuro ? '#22c55e' : '#000',
              fontSize: '1.5rem',
              cursor: 'pointer'
            }}>         
              <img src="/cad_pro.png" alt="Logo" style={{ width: '50%', borderRadius: '0.5rem', margin: '0 auto' }} />
         </button>

        <button onClick={() => setPaginaAtual('cadblo')} title="Bloqueio de Produto"
            style={{
              backgroundColor: paginaAtual === 'cadblo' ? '#22c55e' : '#f0f0f0',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.5rem',
              color: isEscuro ? '#22c55e' : '#000',
              fontSize: '1.5rem',
              cursor: 'pointer'
            }}>         
              <img src="/bloq.png" alt="Logo" style={{ width: '50%', borderRadius: '0.5rem', margin: '0 auto' }} />
         </button>

        <button onClick={() => setPaginaAtual('cadtip')} title="Cadastro Tipo Endereço"
            style={{
              backgroundColor: paginaAtual === 'cadtip' ? '#22c55e' : '#f0f0f0',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.5rem',
              color: isEscuro ? '#22c55e' : '#000',
              fontSize: '1.5rem',
              cursor: 'pointer'
            }}>         
              <img src="/local_Est2.PNG" alt="Logo" style={{ width: '90%', borderRadius: '0.5rem', margin: '0 auto' }} />
         </button>

            
        <button onClick={() => setPaginaAtual('cadend')} title="Cadastro de Endereço"
            style={{
              backgroundColor: paginaAtual === 'cadend' ? '#22c55e' : '#f0f0f0',
              border: 'none',
              borderRadius: '0.5rem',
              padding: '0.5rem',
              color: isEscuro ? '#22c55e' : '#000',
              fontSize: '1.5rem',
              cursor: 'pointer'
            }}>         
              <img src="/local_Est.PNG" alt="Logo" style={{ width: '60%', borderRadius: '0.5rem', margin: '0 auto' }} />
         </button>

        </div>

        {/* Base: botão de logout */}
        <button
          onClick={() => handleClick('Sair')}
          title="Sair"
          style={{
            backgroundColor: 'transparent',
            border: 'none',
            cursor: 'pointer',
            padding: '0.5rem',
          }}
        >
          <img
            src="/logout.png"
            alt="Sair"
            style={{
              backgroundColor: paginaAtual === '' ? '#22c55e' : '#f0f0f0',
              width: '75px',
              height: '40px',
              objectFit: 'contain',
              color: isEscuro ? '#22c55e' : '#000',
              filter: 'drop-shadow(0 0 2px #ffffff)'
              
            }}
          />
        </button>
      </div>

      {/* Área principal com cabeçalho e conteúdo */}
      <div style={{
        flex: 1,
        display: 'flex',
        flexDirection: 'column',
        marginLeft: '1.5rem'
      }}>
        {/* Cabeçalho */}
        <div style={{
          height: '60px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          padding: '0 1.5rem',
          backgroundColor: isEscuro ? '#000000' : '#ffffff',
          borderBottom: isEscuro ? '2px solid #2e2e2e' : '2px solid #ccc',
          borderTopLeftRadius: '1rem',
          borderTopRightRadius: '1rem',
          boxShadow: isEscuro ? '0 2px 4px rgba(255, 255, 255, 0.1)' : '0 2px 4px rgba(0, 0, 0, 0.1)'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            {/*<img src="/logo.jpeg" alt="Logo" style={{ height: '30px' }} />*/}
            <span style={{ fontWeight: 'bold', fontSize: '1rem' }}>
              BR Motorsport Teste
            </span>
          </div>

         <UserDropdown/>

        </div>

        {/* Área de conteúdo */}
        <div style={{
          flex: 1,
          backgroundColor: isEscuro ? '#030303' : '#ffffff',
          padding: '2rem',
          borderBottomLeftRadius: '1rem',
          borderBottomRightRadius: '1rem',
          boxShadow: isEscuro ? '0 0 10px rgb(255, 255, 255)' : '0 0 10px rgba(0,0,0,0.1)',
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'flex-start'
        }}>
          {renderConteudo()}
        </div>
      </div>
    </div>
  );
}
