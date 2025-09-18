// components/Form/LimiteAviso.tsx
export default function LimiteAviso({ condicao }: { condicao: boolean }) {
  return condicao ? (
    <p style={{ color: '#ff0808', fontSize: 12 }}>
      Você atingiu o limite máximo de caracteres permitidos.
    </p>
  ) : null;
}
