// pages/helper-imp/index.tsx
import { useEffect, useState } from 'react';
import Head from 'next/head';
import { apiClient } from '@/services/api/apiClient';

// Tipos
type FuncaoEtiqueta = {
    funcao: string;
    descricao: string;
    exemplo?: string;
    tipo?: string;
    fixo?: string[];
    campos_substituives: (string | { [key: string]: string[] })[];
};

export default function HelperImpUnico() {
    const [empresa] = useState('01');
    const [filial] = useState('A001');
    const [funcoes, setFuncoes] = useState<FuncaoEtiqueta[]>([]);
    const [funcaoSelecionada, setFuncaoSelecionada] = useState<FuncaoEtiqueta | null>(null);
    const [loading, setLoading] = useState(true);
    const [loadingDetalhes, setLoadingDetalhes] = useState(false);

    const funcoesPermitidas = ['Picking', 'Endereco', 'Packing_List', 'UZ', 'Pallet_Separacao'];

    useEffect(() => {
        async function fetchFuncoes() {
            try {
                setLoading(true);
                const res = await apiClient.get(`/setup-printer/helper/?empresa=${empresa}&filial=${filial}`);
                const data = res.data || [];
                const filtradas = data.filter((x: FuncaoEtiqueta) => funcoesPermitidas.includes(x.funcao));
                setFuncoes(filtradas);
            } catch {
                setFuncoes([]);
            } finally {
                setLoading(false);
            }
        }

        fetchFuncoes();
    }, [empresa, filial]);

    async function carregarDetalhes(funcao: string) {
        setLoadingDetalhes(true);
        try {
            const res = await apiClient.get(`/setup-printer/helper/?empresa=${empresa}&filial=${filial}&funcao=${funcao}`);
            let data = res.data;
            // Se vier objeto, transforma em array
            if (data && !Array.isArray(data)) {
                data = [data];
            }
            const detalhes = (data || []).find((x: FuncaoEtiqueta) => x.funcao === funcao);
            setFuncaoSelecionada(detalhes || null);
        } catch {
            setFuncaoSelecionada(null);
        } finally {
            setLoadingDetalhes(false);
        }
    }

    return (
        <>
            <Head>
                <title>Funções de Impressão</title>
            </Head>

            <div style={{
                padding: '2rem',
                backgroundColor: '#f9f9f9',
                minHeight: '100vh',
                fontFamily: 'Arial, sans-serif'
            }}>
                <h1 style={{
                    marginBottom: '2rem',
                    color: '#000000',
                    fontSize: '2rem',
                    fontWeight: 600
                }}>
                    Gerenciador de Funções de Impressão
                </h1>

                <div style={{
                    display: 'flex',
                    flexWrap: 'wrap',
                    gap: '2rem'
                }}>
                    {/* Lista de funções */}
                    <div style={{
                        flex: '1 1 40%',
                        background: '#fff',
                        borderRadius: 12,
                        boxShadow: '0 2px 12px rgba(0,0,0,0.05)',
                        padding: '1.5rem',
                        overflowX: 'auto'
                    }}>
                        <h2 style={{ fontSize: '1.25rem', color: '#333', marginBottom: 16 }}>Funções</h2>
                        {loading ? (
                            <p>Carregando...</p>
                        ) : (
                            <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                                <thead>
                                    <tr style={{ background: '#f0f0f0' }}>
                                        <th style={{ textAlign: 'left', padding: '8px' }}>Função</th>
                                        <th style={{ textAlign: 'left', padding: '8px' }}>Descrição</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {funcoes.map(f => (
                                        <tr
                                            key={f.funcao}
                                            onClick={() => carregarDetalhes(f.funcao)}
                                            style={{
                                                cursor: 'pointer',
                                                backgroundColor: funcaoSelecionada?.funcao === f.funcao ? '#e3f2fd' : undefined,
                                                transition: 'background 0.2s',
                                            }}
                                            onMouseEnter={e => (e.currentTarget.style.backgroundColor = '#e3f2fd')}
                                            onMouseLeave={e => {
                                                if (funcaoSelecionada?.funcao === f.funcao) {
                                                    e.currentTarget.style.backgroundColor = '#e3f2fd';
                                                } else {
                                                    e.currentTarget.style.backgroundColor = '#fff';
                                                }
                                            }}
                                        >
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>{f.funcao}</td>
                                            <td style={{ padding: '8px', borderBottom: '1px solid #eee' }}>{f.descricao}</td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>

                    {/* Detalhes da função */}
                    <div style={{
                        flex: '1 1 55%',
                        background: '#fff',
                        borderRadius: 16,
                        boxShadow: '0 4px 16px rgba(25, 118, 210, 0.08)',
                        padding: '2rem 2.5rem',
                        minHeight: 260,
                        display: 'flex',
                        flexDirection: 'column',
                        justifyContent: 'center',
                        alignItems: 'flex-start',
                        border: '1px solid #e3f2fd'
                    }}>
                        {loadingDetalhes ? (
                            <p style={{ color: '#888', fontSize: 16 }}>Carregando detalhes...</p>
                        ) : funcaoSelecionada ? (
                            <div style={{
                                width: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                gap: '1.2rem'
                            }}>
                                <div style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '1rem',
                                    marginBottom: '0.5rem'
                                }}>
                                    <span style={{
                                        display: 'inline-block',
                                        width: 36,
                                        height: 36,
                                        background: '#e3f2fd',
                                        borderRadius: '50%',
                                        textAlign: 'center',
                                        lineHeight: '36px',
                                        fontWeight: 700,
                                        color: '#1976d2',
                                        fontSize: 20,
                                        boxShadow: '0 2px 8px #1976d222'
                                    }}>
                                        {funcaoSelecionada.funcao[0]}
                                    </span>
                                    <h2 style={{
                                        fontSize: '1.7rem',
                                        color: '#1976d2',
                                        fontWeight: 700,
                                        margin: 0
                                    }}>
                                        {funcaoSelecionada.funcao}
                                    </h2>
                                </div>
                                <div style={{
                                    color: '#555',
                                    fontSize: '1.1rem',
                                    fontWeight: 500,
                                    marginBottom: '0.5rem'
                                }}>
                                    {funcaoSelecionada.descricao}
                                </div>
                                <div style={{
                                    display: 'flex',
                                    gap: '2rem',
                                    flexWrap: 'wrap'
                                }}>
                                    {funcaoSelecionada.tipo && (
                                        <div style={{
                                            background: '#fffde7',
                                            borderRadius: 6,
                                            padding: '6px 16px',
                                            fontWeight: 600,
                                            color: '#f9a825',
                                            boxShadow: '0 1px 4px #f9a82522'
                                        }}>
                                            <span style={{ marginRight: 8 }}>Tipo:</span>
                                            {funcaoSelecionada.tipo}
                                        </div>
                                    )}
                                    {funcaoSelecionada.fixo && (
                                        <div style={{
                                            background: '#e0f7fa',
                                            borderRadius: 6,
                                            padding: '6px 16px',
                                            fontWeight: 600,
                                            color: '#00838f',
                                            boxShadow: '0 1px 4px #00838f22'
                                        }}>
                                            <span style={{ marginRight: 8 }}>Fixo:</span>
                                            {funcaoSelecionada.fixo.join(', ')}
                                        </div>
                                    )}
                                    {funcaoSelecionada.exemplo && (
                                        <div style={{
                                            background: '#e3f2fd',
                                            borderRadius: 6,
                                            padding: '6px 16px',
                                            fontWeight: 600,
                                            color: '#1976d2',
                                            boxShadow: '0 1px 4px #1976d222'
                                        }}>
                                            <span style={{ marginRight: 8 }}>Exemplo:</span>
                                            {funcaoSelecionada.exemplo}
                                        </div>
                                    )}
                                </div>
                                <hr style={{
                                    width: '100%',
                                    border: 'none',
                                    borderTop: '1px solid #e3f2fd',
                                    margin: '1rem 0'
                                }} />
                                <div>
                                    <span style={{
                                        fontWeight: 700,
                                        color: '#1976d2',
                                        fontSize: '1.1rem'
                                    }}>Campos substituíveis:</span>
                                    <ul style={{
                                        marginTop: 12,
                                        paddingLeft: 22,
                                        fontSize: '1rem',
                                        color: '#444'
                                    }}>
                                        {funcaoSelecionada.campos_substituives.map((campo, idx) => {
                                            if (typeof campo === 'string') {
                                                return (
                                                    <li key={idx} style={{
                                                        marginBottom: 6,
                                                        background: '#f5f5f5',
                                                        borderRadius: 4,
                                                        padding: '4px 10px',
                                                        display: 'inline-block',
                                                        fontWeight: 500
                                                    }}>
                                                        {campo}
                                                    </li>
                                                );
                                            } else {
                                                return Object.entries(campo).map(([key, values]) => (
                                                    <li key={key} style={{
                                                        marginBottom: 6,
                                                        background: '#f5f5f5',
                                                        borderRadius: 4,
                                                        padding: '4px 10px',
                                                        display: 'inline-block',
                                                        fontWeight: 500
                                                    }}>
                                                        <b style={{ color: '#1976d2' }}>{key}:</b> {values.join(', ')}
                                                    </li>
                                                ));
                                            }
                                        })}
                                    </ul>
                                </div>
                            </div>
                        ) : (
                            <p style={{ color: '#888', fontStyle: 'italic', fontSize: 16 }}>
                                Clique em uma função para ver os detalhes.
                            </p>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
