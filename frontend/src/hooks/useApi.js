import { useCallback, useEffect, useState } from 'react';
import { mensajeDeError } from '../api/http.js';

/**
 * Hook propio que ejecuta una petición cuando el componente se monta
 * (o cuando cambian las dependencias) y expone datos, cargando y error.
 */
export function useApi(peticion, dependencias = []) {
  const [datos, setDatos] = useState(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  // La función de la petición solo cambia cuando cambian sus dependencias (por ejemplo, el filtro)
  const ejecutar = useCallback(peticion, dependencias);

  const recargar = useCallback(async () => {
    setCargando(true);
    setError('');
    try {
      setDatos(await ejecutar());
    } catch (e) {
      setError(mensajeDeError(e));
    } finally {
      setCargando(false);
    }
  }, [ejecutar]);

  useEffect(() => {
    let cancelado = false;
    setCargando(true);
    setError('');
    ejecutar()
      .then((d) => !cancelado && setDatos(d))
      .catch((e) => !cancelado && setError(mensajeDeError(e)))
      .finally(() => !cancelado && setCargando(false));
    // Limpieza: si el componente se desmonta antes de que llegue la respuesta, se ignora
    return () => {
      cancelado = true;
    };
  }, [ejecutar]);

  return { datos, cargando, error, recargar, setDatos };
}
