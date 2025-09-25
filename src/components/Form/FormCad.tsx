import React, { ReactNode } from 'react';
import InputForm from './InputForm';
import styles from './FormCad.module.css';

export interface Field {
  name: string;
  label: string;
  value: string | number | boolean;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  type?: string;
  autoComplete?: string;
  onSearch?: () => void;
  maxLength?: number;
}

export interface FormCadProps {
  fields: Field[];
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  mensagem?: string;
  tipoMsg?: 'sucesso' | 'erro';
  children?: ReactNode;
  autoComplete?: string;
  caminho?: string;
}

const FormCad: React.FC<FormCadProps> = ({ fields, onSubmit, mensagem, tipoMsg, children, autoComplete, caminho }) => {
  return (
    <div className={styles.container}>
      {caminho && (
        <div className={styles.caminho}>{caminho}</div>
      )}
      <h2 className={styles.titulo}>Cadastro</h2>
      <div className={styles.card}>
        {mensagem && (
          <div className={tipoMsg === 'sucesso' ? styles.sucesso : styles.erro}>{mensagem}</div>
        )}
        <form className={styles.form} onSubmit={onSubmit} autoComplete={autoComplete}>
          <div className={styles.grid}>
            {fields.map((field) => (
              field.type === 'checkbox' ? (
                <div key={field.name} className={styles.checkboxRow}>
                  <label className={styles.label} htmlFor={field.name}>{field.label}</label>
                  <input
                    className={styles.input}
                    name={field.name}
                    id={field.name}
                    type="checkbox"
                    checked={field.value === true || field.value === 'Sim'}
                    onChange={field.onChange}
                  />
                </div>
              ) : (
                <div key={field.name}>
                  {/* Renderiza InputForm para campos de texto */}
                  {/* ...existing code... */}
                  <InputForm
                    label={field.label}
                    name={field.name}
                    value={field.value}
                    onChange={field.onChange}
                    type={field.type || 'text'}
                    maxLength={(field as any).maxLength}
                    onSearch={(field as any).onSearch}
                    flex={(field as any).flex}
                  />
                </div>
              )
            ))}
          </div>
          <div className={styles.botoes}>
            {React.Children.map(children, (child) => {
              if (!React.isValidElement(child)) return child;
              // Força tipagem para acessar props de botão
              const btnProps = child.props as React.ButtonHTMLAttributes<HTMLButtonElement>;
              const tipo = btnProps.type;
              let btnClass = styles.btnPrincipal;
              if (tipo === 'button' || tipo === 'reset') btnClass = styles.btnSecundario;
              const className = btnProps.className
                ? btnProps.className + ' ' + btnClass
                : btnClass;
              return React.cloneElement(child as React.ReactElement<any>, { className });
            })}
          </div>
        </form>
      </div>
    </div>
  );
};

export default FormCad;
