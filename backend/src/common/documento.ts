/**
 * Reglas del documento de identidad de un cliente (HU-02).
 *
 * La DIAN calcula el dígito de verificación del NIT multiplicando cada dígito,
 * de derecha a izquierda, por estos pesos; el residuo de la suma entre 11 da el dígito.
 */
const PESOS_DIAN = [3, 7, 13, 17, 19, 23, 29, 37, 41, 43, 47, 53, 59, 67, 71];

/** Dígito de verificación de un NIT (solo los números, sin el dígito). */
export function digitoVerificacion(nit: string): number {
  const suma = [...nit].reverse().reduce((total, digito, i) => total + Number(digito) * PESOS_DIAN[i], 0);
  const residuo = suma % 11;
  return residuo < 2 ? residuo : 11 - residuo;
}

/** NIT con el formato 900123456-8 y dígito de verificación correcto. */
export function esNitValido(valor: string): boolean {
  const partes = /^(\d{9})-(\d)$/.exec(valor);
  return !!partes && digitoVerificacion(partes[1]) === Number(partes[2]);
}

/** Cédula de ciudadanía: de 5 a 10 dígitos, sin puntos ni guion. */
export function esCedulaValida(valor: string): boolean {
  return /^\d{5,10}$/.test(valor);
}

export function esDocumentoValido(valor: unknown): boolean {
  return typeof valor === 'string' && (esCedulaValida(valor) || esNitValido(valor));
}

export const MENSAJE_DOCUMENTO =
  'El documento debe ser una cédula (5 a 10 dígitos) o un NIT con dígito de verificación válido (900123456-8)';
