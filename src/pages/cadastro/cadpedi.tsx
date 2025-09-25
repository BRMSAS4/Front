'use client';
import { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useTheme } from '@/contexts/ThemeContext';
import { useRouter } from 'next/router';
import { useUserContext } from '@/contexts/UserContext';
import { refreshTokenIfNeeded } from '@/services/auth';
import { apiClient } from '@/services/api/apiClient';

import BotaoPadrao from '@/components/Button/BotaoPadrao';
import InputForm from '@/components/Form/InputForm';
import SelectModal from '@/components/GetApi/ModalGet';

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

interface Empresa {
  id: number;
  codigo: string;
  nome_fantasia: string;
}

interface Filial {
  id: number;
  codigo: string;
  nome_fantasia: string;
}

export default function CadastroPedido({ pedidoSelecionado = null, onVoltar }: Props) {
  const { tema } = useTheme();
  const router = useRouter();
  const { empresaSelecionada, filialSelecionada } = useUserContext();

  const [showModalEmpresa, setShowModalEmpresa] = useState(false);
  const [showModalFilial, setShowModalFilial] = useState(false);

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

  useEffect(() => {
    setPedido((prev) => ({
      ...prev,
      empresa: empresaSelecionada,
      filial: filialSelecionada,
    }));
  }, [empresaSelecionada, filialSelecionada]);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPedido((prev) => ({ ...prev, [name]: value }));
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

  const adicionarItem = () => {
    setPedido((prev) => ({ ...prev, items: [...prev.items, { produto: '', quantidade: 0 }] }));
  };

  const removerItem = (index: number) => {
    const novosItens = pedido.items.filter((_, i) => i !== index);
    setPedido((prev) => ({ ...prev, items: novosItens }));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();

    const resultado = await apiClient.post('/pedido_recebimento/', pedido);

    if (resultado.success) {
      alert('✅ Pedido cadastrado com sucesso!');
      console.log('Resposta da API:', resultado.data);
    } else {
      alert(`❌ Erro ao cadastrar Pedido: ${resultado.error}`);
      console.error('Detalhe do erro:', resultado.detail);
    }
  };

  const finalizarPedido = async () => {
    try {
      const token = localStorage.getItem('accessToken');
      const codigoPedido = pedido.codigo;

      const response = await fetch(`http://159.65.242.223:8003/api/v1/recebimento/${codigoPedido}/`, {
        method: 'POST',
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
    <div style={{ maxWidth: '800px', margin: '32px auto', padding: '24px', border: '1px solid #ccc', borderRadius: '8px', backgroundColor: '#f9f9f9' }}>
      <h2 style={{ textAlign: 'center', marginBottom: '24px', fontSize: '1.8rem', fontWeight: 'bold' }}>
        {pedidoSelecionado ? 'Editar Pedido' : 'Cadastro de Pedido'}
      </h2>
      <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
        {/* Empresa */}
        <InputForm
          label="Empresa"
          name="empresa"
          value={pedido.empresa}
          onChange={handleChange}
          maxLength={2}
          onSearch={() => setShowModalEmpresa(true)} flex={undefined}        />
        {showModalEmpresa && (
          <SelectModal
            title="Selecionar Empresa"
            url="http://159.65.242.223:8003/api/v1/empresa/"
            displayField={(item: Empresa) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(empresa: Empresa) => {
              setPedido({ ...pedido, empresa: empresa.codigo, filial: '' });
              setShowModalEmpresa(false);
            }}
            onClose={() => setShowModalEmpresa(false)}
          />
        )}

        {/* Filial */}
        <InputForm
          label="Filial"
          name="filial"
          value={pedido.filial}
          onChange={handleChange}
          maxLength={4}
          onSearch={() => {
            if (!pedido.empresa) return alert('Selecione primeiro uma empresa!');
            setShowModalFilial(true);
          } } flex={undefined}        />
        {showModalFilial && (
          <SelectModal
            title="Selecionar Filial"
            url={`http://159.65.242.223:8003/api/v1/filial/?empresa=${pedido.empresa}`}
            displayField={(item: Filial) => `${item.codigo} - ${item.nome_fantasia}`}
            onSelect={(filial: Filial) => {
              setPedido({ ...pedido, filial: filial.codigo });
              setShowModalFilial(false);
            }}
            onClose={() => setShowModalFilial(false)}
          />
        )}

        {/* Nota e Código */}
        {(['nota', 'codigo'] as const).map((campo) => (
          <InputForm
            key={campo}
            label={campo.toUpperCase()}
            name={campo}
            value={pedido[campo]}
            onChange={handleChange} flex={undefined} maxLength={undefined} onSearch={undefined}          />
        ))}

        <h3 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '16px' }}>Itens do Pedido:</h3>
        {pedido.items.map((item, index) => (
          <div key={index} style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
            <input
              placeholder="Produto"
              value={item.produto}
              onChange={(e) => handleItemChange(index, 'produto', e.target.value)}
              style={{ border: '1px solid #ccc', flex: 2, padding: '0.5rem', borderRadius: '4px' }}
            />
            <input
              placeholder="Quantidade"
              type="number"
              value={item.quantidade}
              onChange={(e) => handleItemChange(index, 'quantidade', Number(e.target.value))}
              style={{ border: '1px solid #ccc', flex: 1, padding: '0.5rem', borderRadius: '4px' }}
            />
            <button
              type="button"
              onClick={() => removerItem(index)}
              style={{ color: 'red', fontWeight: 'bold', border: 'none', background: 'transparent', cursor: 'pointer' }}
            >
              X
            </button>
          </div>
        ))}

        <BotaoPadrao label="Adicionar Item" onClick={adicionarItem} tipo="secundario" />
        <BotaoPadrao label="Salvar" type="submit" onClick={undefined} tipo="verde" />
        {/*label="Cancelar" type="button" onClick={handleCancelar} tipo="vermelho" */}
        <BotaoPadrao label="Finalizar" type="button" tipo="vermelho" onClick={finalizarPedido} />

      {onVoltar && (
        <BotaoPadrao label="Voltar" type="button" onClick={onVoltar} tipo="vermelho" />
      )}
      </form>
    </div>
  );
}