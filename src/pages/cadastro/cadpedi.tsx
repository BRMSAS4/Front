'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/router';

import { refreshTokenIfNeeded } from '@/services/auth';
import InputForm from '@/components/Form/InputForm';
import BotaoPadrao from '@/components/Button/BotaoPadrao';

type ItemPedido = {
  produto: string;
  quantidade: number;
};

type Pedido = {
  empresa: string;
  filial: string;
  nota: string;
  codigo: string;
  items: ItemPedido[];
};

type Props = {
  pedidoSelecionado?: Pedido | null;
  onVoltar?: () => void;
};

export default function CadastroPedido({ pedidoSelecionado = null, onVoltar }: Props) {
  const { tema } = useTheme();
  //const isEscuro = tema === 'escuro';
  const router = useRouter();

  const [pedido, setPedido] = useState<Pedido>({
    empresa: pedidoSelecionado?.empresa || '',
    filial: pedidoSelecionado?.filial || '',
    nota: pedidoSelecionado?.nota || '',
    codigo: pedidoSelecionado?.codigo || '',
    items: pedidoSelecionado?.items || [{ produto: '', quantidade: 0 }],
  });

  useEffect(() => {
    const validarToken = async () => {
      const token = await refreshTokenIfNeeded();
      if (!token) {
        alert('Sessão expirada. Faça login novamente.');
        router.push('/');
      }
    };
    validarToken();
  }, [router]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPedido((prev) => ({ 
      ...prev,
       [name]: value 
      }));

   /* setLimiteAtingido(prev => ({
      ...prev,
      [name]: maxLength !== -1 && value.length >= maxLength,
    }));*/

  };

  function handleItemChange<K extends keyof ItemPedido>(
    index: number,
    field: K,
    value: ItemPedido[K]
  ) {
    const novosItens = [...pedido.items];
    novosItens[index][field] = value;
    setPedido({ ...pedido, items: novosItens });
  }
  ;
    const adicionarItem = () => {
    setPedido((prev) => ({ ...prev, items: [...prev.items, { produto: '', quantidade: 0 }] }));
  };

  const removerItem = (index: number) => {
    const novosItens = pedido.items.filter((_, i) => i !== index);
    setPedido((prev) => ({ ...prev, items: novosItens }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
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
      }
    } catch (error) {
      console.error('Erro na requisição Pedido:', error);
      alert('❌ Erro ao cadastrar Pedido. Tente novamente.');
    }
  };

  const finalizarPedido = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const codigoPedido = pedido.codigo;

      const response = await fetch(`http://159.65.242.223:8003/api/v1/recebimento/${codigoPedido}/`, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ status: 'Finalizado' }),
      });

      const data = await response.json();

      if (response.ok) {
        alert('✅ Pedido finalizado com sucesso!');
        console.log('Finalização:', data);
      } else {
        alert(`❌ Erro ao finalizar Pedido: ${data.message || 'Verifique o código.'}`);
      }
    } catch (error) {
      console.error('Erro geral:', error);
      alert('❌ Erro inesperado ao finalizar.');
    }
  };

  return (
    <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      <h2>{pedidoSelecionado ? 'Editar Pedido' : 'Novo Pedido'}</h2>

      {(['empresa', 'filial', 'nota', 'codigo'] as const).map((campo) => (
        <div key={campo}>
          <label>{campo.toUpperCase()}</label>
          <input
            name={campo}
            value={pedido[campo]}
            onChange={handleChange}
            style={{ border: '1px solid #ccc', padding: '0.5rem', width: '100%' }}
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
            style={{ border: '1px solid #ccc', flex: 2, padding: '0.5rem' }}
          />
          <input
            placeholder="Quantidade"
            type="number"
            value={item.quantidade}
            onChange={(e) => handleItemChange(index, 'quantidade', Number(e.target.value))}
            style={{ border: '1px solid #ccc', flex: 1, padding: '0.5rem' }}
          />
          <button
            type="button"
            onClick={() => removerItem(index)}
            style={{ color: 'red', fontWeight: 'bold' }}
          >
            X
          </button>
        </div>
      ))}

      <BotaoPadrao label="Adicionar Item" onClick={adicionarItem} tipo="secundario" />
      <BotaoPadrao label="Salvar Pedido" type="submit" onClick={undefined} />

      <button
        type="button"
        style={{ background: 'red', fontWeight: 'bold', color: 'white', padding: '10px', borderRadius: '8px' }}
        onClick={finalizarPedido}
      >
        Finalizar Pedido
      </button>

      {onVoltar && (
        <BotaoPadrao label="Voltar" onClick={onVoltar} tipo="secundario" />
      )}
    </form>
  );
}
