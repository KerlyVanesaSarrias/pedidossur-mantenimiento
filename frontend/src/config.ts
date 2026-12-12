/**
 * Datos del proyecto que se muestran en la página de presentación.
 * Para publicar el video de la demostración basta con pegar aquí el enlace de YouTube
 * (por ejemplo https://youtu.be/abc123) y volver a desplegar.
 */
export const VIDEO_URL = '';

export const REPOSITORIO = 'https://github.com/KerlyVanesaSarrias/pedidossur';

export const AUTORA = 'Kerly Vanessa Sarrias Rojas';
export const INSTITUCION = 'Corporación Universitaria Iberoamericana';

/** Convierte un enlace de YouTube en la dirección para incrustarlo con <iframe>. */
export function videoEmbebido(url: string): string {
  if (!url) return '';
  const id = url.match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/)?.[1];
  return id ? `https://www.youtube-nocookie.com/embed/${id}` : url;
}
