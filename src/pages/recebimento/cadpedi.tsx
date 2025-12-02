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

import styles from './cadpedi.module.css';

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

    if (!pedido.empresa || !pedido.filial) {
      alert('Os campos Empresa e Filial são obrigatórios!');
      return;
    }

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

      const response = await fetch(`http://209.97.151.222:8003/api/v1/recebimento/${codigoPedido}/`, {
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
    <div className={styles.container}>
      <h2 className={styles.titulo}>
        {pedidoSelecionado ? 'Editar Pedido' : 'Pedido Recebimento'}
      </h2>
      <form onSubmit={handleSubmit} className={styles.formulario}>
        {/* Empresa */}
        <InputForm
          label={<span>Empresa<span style={{ color: 'red' }}>*</span></span>}
          name="empresa"
          value={pedido.empresa}
          onChange={handleChange}
          maxLength={2}
          onSearch={() => setShowModalEmpresa(true)} flex={undefined}
        />
        {showModalEmpresa && (
          <SelectModal
            title="Selecionar Empresa"
            url="http://209.97.151.222:8003/api/v1/empresa/"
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
          label={<span>Filial<span style={{ color: 'red' }}>*</span></span>}
          name="filial"
          value={pedido.filial}
          onChange={handleChange}
          maxLength={4}
          onSearch={() => {
            if (!pedido.empresa) return alert('Selecione primeiro uma empresa!');
            setShowModalFilial(true);
          }} flex={undefined}
        />
        {showModalFilial && (
          <SelectModal
            title="Selecionar Filial"
            url={`http://209.97.151.222:8003/api/v1/filial/?empresa=${pedido.empresa}`}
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

        <h3 className={styles.itensTitulo}>Itens do Pedido:</h3>
        {pedido.items.map((item, index) => (
          <div key={index} className={styles.itemLinha}>
            <input
              placeholder="Produto"
              value={item.produto}
              onChange={(e) => handleItemChange(index, 'produto', e.target.value)}
              className={styles.inputProduto}
            />
            <input
              placeholder="Quantidade"
              type="number"
              value={item.quantidade}
              onChange={(e) => handleItemChange(index, 'quantidade', Number(e.target.value))}
              className={styles.inputQuantidade}
            />
            <button
              type="button"
              onClick={() => removerItem(index)}
              className={styles.btnRemover}
            >
              X
            </button>
          </div>
        ))}

        <BotaoPadrao label="Adicionar Item" onClick={adicionarItem} tipo="primario" />
        <BotaoPadrao label="Salvar" type="submit" onClick={undefined} tipo="verde" />
        {/*label="Cancelar" type="button" onClick={handleCancelar} tipo="vermelho" */}
        <BotaoPadrao label="Finalizar" type="button" tipo="vermelho" onClick={finalizarPedido} />
        <BotaoPadrao
          label="Cancelar"
          type="button"
          tipo="vermelho"
          onClick={() => setPedido({
            empresa: "",
            filial: "",
            nota: "",
            codigo: "",
            items: [{ produto: "", quantidade: 0 }]
          })}
        />
        {onVoltar && (
          <BotaoPadrao label="Voltar" type="button" onClick={onVoltar} tipo="vermelho" />
        )}
      </form>
    </div>
  );
}