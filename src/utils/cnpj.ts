// src/utils/cnpj.ts

/**
 * Formata um CNPJ para o padrão 99.999.999/9999-99
 */
export function formatarCNPJ(valor: string): string {
  const somenteNumeros = valor.replace(/\D/g, '').slice(0, 14);
  return somenteNumeros
    .replace(/^(\d{2})(\d)/, '$1.$2')
    .replace(/^(\d{2})\.(\d{3})(\d)/, '$1.$2.$3')
    .replace(/\.(\d{3})(\d)/, '.$1/$2')
    .replace(/(\d{4})(\d)/, '$1-$2');
}

/**
 * Remove todos os caracteres não numéricos do CNPJ
 */
export function limparCNPJ(valor: string): string {
  return valor.replace(/\D/g, '').slice(0, 14);
}

/**
 * Valida se o CNPJ tem 14 dígitos
 */
export function validarCNPJ(valor: string): boolean {
  const cnpj = limparCNPJ(valor);
  return cnpj.length === 14;
}
