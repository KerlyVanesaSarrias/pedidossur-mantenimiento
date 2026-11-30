import { createContext, useContext, useState } from 'react';
import { authApi } from '../api/servicios.js';

const AuthContext = createContext(null);

const leerUsuario = () => {
  const guardado = localStorage.getItem('ps_usuario') ?? sessionStorage.getItem('ps_usuario');
  return guardado ? JSON.parse(guardado) : null;
};

/** Guarda quién inició sesión y lo comparte con cualquier componente sin pasar props. */
export function AuthProvider({ children }) {
  // El valor inicial se lee del navegador para no perder la sesión al recargar
  const [usuario, setUsuario] = useState(leerUsuario);

  /** Con "Recordarme" la sesión queda en localStorage; si no, solo dura mientras la pestaña esté abierta. */
  async function login(correo, clave, recordar = true) {
    const { token, usuario } = await authApi.login(correo, clave);
    const almacen = recordar ? localStorage : sessionStorage;
    almacen.setItem('ps_token', token);
    almacen.setItem('ps_usuario', JSON.stringify(usuario));
    setUsuario(usuario);
    return usuario;
  }

  function logout() {
    for (const almacen of [localStorage, sessionStorage]) {
      almacen.removeItem('ps_token');
      almacen.removeItem('ps_usuario');
    }
    setUsuario(null);
  }

  /** true si el usuario tiene alguno de los roles indicados */
  const tieneRol = (...roles) => !!usuario && roles.includes(usuario.rol);

  return <AuthContext.Provider value={{ usuario, login, logout, tieneRol }}>{children}</AuthContext.Provider>;
}

/** Atajo para consumir el contexto: const { usuario } = useAuth(); */
export function useAuth() {
  const contexto = useContext(AuthContext);
  if (!contexto) throw new Error('useAuth debe usarse dentro de <AuthProvider>');
  return contexto;
}
