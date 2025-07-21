'use client';
import { useState, useEffect } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { refreshTokenIfNeeded } from "@/utils/auth";
import { useRouter } from 'next/router';

export default function CadastroPedido({ pedidoSelecionado = null, onVoltar }) {
  const { tema } = useTheme();
  const isEscuro = tema === 'escuro';
  const router = useRouter();

  useEffect(() => {
    const validarToken = async () => {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        alert("Sessão expirada. Faça login novamente.");
        router.push('/');
      }
    };
    validarToken();
  }, [router]);

  const [pedido, setPedido] = useState({
    empresa: pedidoSelecionado?.empresa || '',
    filial: pedidoSelecionado?.filial || '',
    nota: pedidoSelecionado?.nota || '',
    codigo: pedidoSelecionado?.codigo || '',
    items: pedidoSelecionado?.items || [{ produto: '', quantidade: 0 }],
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setPedido({ ...pedido, [name]: value });
  };

  const handleItemChange = (index, field, value) => {
    const novosItens = [...pedido.items];
    novosItens[index][field] = value;
    setPedido({ ...pedido, items: novosItens });
  };

  const adicionarItem = () => {
    setPedido({ ...pedido, items: [...pedido.items, { produto: '', quantidade: 0 }] });
  };

  const removerItem = (index) => {
    const novosItens = pedido.items.filter((_, i) => i !== index);
    setPedido({ ...pedido, items: novosItens });
  };

  const handleSubmit =  async (e) => {
    e.preventDefault();
    console.log('Dados do Pedido:', pedido);
      try {
      const token = localStorage.getItem('accessToken');

      const response = await fetch('http://159.65.242.223:8003/api/v1/recebimento/pedido_recebimento/', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(pedido),
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Pedido cadastrado com sucesso!');
        console.log('Resposta da API:', data);
      } else {
        alert(`❌ Erro ao cadastrar Pedido: ${data.message || 'Verifique os dados.'}`);
        console.log('Resposta da API:', data);
      }
    } catch (error) {
      console.error('Erro na requisição Pedido:', error);
      alert('❌ Erro ao cadastrar Filial. Tente novamente.' );
     
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ maxWidth: '600px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h2>{pedidoSelecionado ? 'Editar Pedido' : 'Novo Pedido'}</h2>

      {['empresa', 'filial', 'nota', 'codigo'].map((campo) => (
        <div key={campo}>
          <label>{campo.toUpperCase()}</label>
          <input
            name={campo}
            value={pedido[campo]}
            onChange={handleChange}
            style={{border: '1px solid #ccc', padding: '0.5rem', width: '100%' }}
          />
        </div>
      ))}

      <h3>Itens do Pedido</h3>
      {pedido.items.map((item, index) => (
        <div key={index} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
          <input
            placeholder="Produto"
            value={item.produto}
            onChange={(e) => handleItemChange(index, 'produto', e.target.value)}
            style={{ border: '1px solid #ccc',flex: 2, padding: '0.5rem' }}
          />
          <input
            placeholder="Quantidade"
            type="number"
            value={item.quantidade}
            onChange={(e) => handleItemChange(index, 'quantidade', e.target.value)}
            style={{ border: '1px solid #ccc',flex: 1, padding: '0.5rem' }}
          />
          <button type="button" onClick={() => removerItem(index)} style={{ color: 'red', fontWeight: 'bold' }}>X</button>
        </div>
      ))}
      <button type="button" style={{ background: '#1e40af',border: '1px solid #ccc',flex: 1, padding: '0.5rem' }} onClick={adicionarItem}>Adicionar Item</button>

      <button type="submit" style={{ background: '#1eaf5aff', color: '#fff', padding: '0.75rem', border: 'none', borderRadius: '0.5rem' }}>
        Salvar Pedido
      </button>

      {onVoltar && (
        <button type="button" onClick={onVoltar} style={{ background: '#ccc', padding: '0.75rem', marginTop: '1rem' }}>
          Voltar
        </button>
      )}
    </form>
  );
}
