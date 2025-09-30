
import { useState } from 'react';
import FormCad from '@/components/Form/FormCad';
import BotaoPadrao from '@/components/Button/BotaoPadrao';

const dadosExemplo = [
  { produto: '12345', descricao: 'Produto A', qtPrevista: 10, qtConferencia: 9 },
  { produto: '67890', descricao: 'Produto B', qtPrevista: 5, qtConferencia: 5 }
];

export default function RelConf() {
  const [dados, setDados] = useState(dadosExemplo);

  const handleConsulta = () => {
    alert('Consulta realizada!');
    // Aqui você pode integrar com API futuramente
  };

  const exportarParaExcel = () => {
    alert('Exportação para Excel!');
    // Aqui você pode integrar com XLSX futuramente
  };

  return (
    <FormCad
      fields={[]}
      onSubmit={e => e.preventDefault()}
      caminho="Missões > Relatório de Conferência"
    >
      <div style={{ display: 'flex', gap: '1rem', justifyContent: 'flex-end', marginBottom: '1rem', transform: 'scale(0.85)' }}>
        <BotaoPadrao type="button" label="Consultar" onClick={handleConsulta} />
        <BotaoPadrao type="button" label="Exportar Excel" onClick={exportarParaExcel} />
      </div>

    </FormCad>
  );
}
