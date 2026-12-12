import axios, { AxiosError } from 'axios';

/** Instancia de Axios con la URL base de la API. Todas las peticiones salen de aquí. */
const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:3100/api',
  // El servidor gratuito se duerme si nadie lo usa y tarda en despertar, por eso el margen amplio
  timeout: 60000,
});

/** El token puede estar en localStorage ("Recordarme") o solo en la pestaña actual. */
export const leerToken = (): string | null => localStorage.getItem('ps_token') ?? sessionStorage.getItem('ps_token');

// Antes de cada petición se agrega el token guardado al iniciar sesión
http.interceptors.request.use((config) => {
  const token = leerToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Si la API responde 401 (token vencido), se limpia la sesión y se vuelve al login
http.interceptors.response.use(
  (respuesta) => respuesta,
  (error: AxiosError) => {
    if (error.response?.status === 401 && !error.config?.url?.endsWith('/auth/login')) {
      for (const almacen of [localStorage, sessionStorage]) {
        almacen.removeItem('ps_token');
        almacen.removeItem('ps_usuario');
      }
      window.location.assign('/login');
    }
    return Promise.reject(error);
  },
);

/** Saca un mensaje legible de un error de Axios. */
/** Cuerpo de error que devuelve NestJS: message es un texto o la lista de errores de validación. */
interface ErrorApi {
  message?: string | string[];
}

export function mensajeDeError(error: unknown): string {
  if (!axios.isAxiosError<ErrorApi>(error)) return 'No se pudo conectar con el servidor';
  const msg = error.response?.data?.message;
  if (Array.isArray(msg)) return msg.join('. ');
  if (error.code === 'ECONNABORTED') return 'El servidor tardó demasiado en responder. Intenta de nuevo.';
  return msg ?? 'No se pudo conectar con el servidor';
}

export default http;
