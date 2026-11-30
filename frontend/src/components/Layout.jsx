import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { iniciales } from './comunes.jsx';
import Icono, { Logo } from './Icono.jsx';

const ROL_TEXTO = { GERENTE: 'Gerencia', VENDEDOR: 'Ventas', BODEGA: 'Bodega' };

// Cada unidad del inventario de contenidos es una opción del menú (Actividad 2, Tabla 2)
const MENU = [
  { a: '/inicio', texto: 'Inicio', icono: 'inicio' },
  { a: '/pedidos', texto: 'Pedidos', icono: 'pedidos' },
  { a: '/inventario', texto: 'Inventario', icono: 'inventario' },
  { a: '/despachos', texto: 'Despachos', icono: 'despachos', roles: ['BODEGA', 'GERENTE'] },
  { a: '/reportes', texto: 'Reportes', icono: 'reportes', roles: ['GERENTE'] },
  { a: '/clientes', texto: 'Clientes', icono: 'clientes' },
];

/** Estructura que se repite en todo el sistema: menú lateral fijo y el contenido a la derecha. */
export default function Layout() {
  const { usuario, logout, tieneRol } = useAuth();
  const navegar = useNavigate();

  function salir() {
    logout();
    navegar('/login');
  }

  return (
    <div className="app">
      <aside className="side">
        <NavLink to="/inicio" className="logo">
          <Logo />
          <span>PedidosSur</span>
        </NavLink>
        {MENU.filter((m) => !m.roles || tieneRol(...m.roles)).map((m) => (
          <NavLink key={m.a} to={m.a} className="nav">
            <Icono nombre={m.icono} />
            <span>{m.texto}</span>
          </NavLink>
        ))}
        <div className="me">
          <div className="av" title={usuario.nombre}>{iniciales(usuario.nombre)}</div>
          <div>
            <b>{usuario.nombre}</b>
            <span className="rol">{ROL_TEXTO[usuario.rol]} · </span>
            <button type="button" onClick={salir} aria-label="Cerrar sesión" title="Cerrar sesión">
              <span className="txt">Cerrar sesión</span>
              <Icono nombre="salir" className="ico-salir" />
            </button>
          </div>
        </div>
      </aside>
      <main className="main">
        <Outlet />
      </main>
    </div>
  );
}
