import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/** Deja pasar a las rutas hijas solo si hay sesión (y, si se indica, el rol correcto). */
export default function RutaPrivada({ roles }) {
  const { usuario, tieneRol } = useAuth();
  const ubicacion = useLocation();

  if (!usuario) return <Navigate to="/login" replace state={{ desde: ubicacion.pathname }} />;
  if (roles && !tieneRol(...roles)) return <Navigate to="/inicio" replace />;
  return <Outlet />;
}
