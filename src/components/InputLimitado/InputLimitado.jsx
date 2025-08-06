import React, { useState } from "react";

export default function InputLimitado({
  label,
  name,
  value,
  onChange,
  maxDigits = 2,
  placeholder = "",
  showWarning = true,
}) {
  const [limiteAtingido, setLimiteAtingido] = useState(false);

  const handleLocalChange = (e) => {
    const val = e.target.value.replace(/\D/g, ""); // somente números

    if (val.length > maxDigits) {
      setLimiteAtingido(true);
      return;
    }

    setLimiteAtingido(false);
    onChange({ target: { name, value: val } }); // mantém padrão do evento
  };

  return (
    <div>
      <label htmlFor={name}>{label}</label>
      <input
        type="text"
        name={name}
        value={value}
        onChange={handleLocalChange}
        placeholder={placeholder}
      />
      {limiteAtingido && showWarning && (
        <p style={{ color: "red", fontSize: "12px" }}>
          Máximo de {maxDigits} dígito(s) permitido(s).
        </p>
      )}
    </div>
  );
}
