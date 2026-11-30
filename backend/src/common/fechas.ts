// El servidor puede estar en otra zona horaria (Render usa UTC), así que los días
// se calculan siempre con la hora de Colombia.
const formato = new Intl.DateTimeFormat('en-CA', {
  timeZone: 'America/Bogota',
  year: 'numeric',
  month: '2-digit',
  day: '2-digit',
});

/** Devuelve el día de una fecha en Colombia con formato AAAA-MM-DD. */
export const diaLocal = (fecha: Date | string = new Date()) => formato.format(new Date(fecha));

/** Suma (o resta) días a un día AAAA-MM-DD. */
export function sumarDias(dia: string, dias: number) {
  const d = new Date(`${dia}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

/** Lista de días entre dos fechas, incluidas ambas. */
export function rangoDias(desde: string, hasta: string) {
  const dias: string[] = [];
  for (let d = desde; d <= hasta; d = sumarDias(d, 1)) dias.push(d);
  return dias;
}
