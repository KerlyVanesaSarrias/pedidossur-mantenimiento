import { NavLink, Outlet, useLocation } from 'react-router-dom';
import Icono from './Icono.jsx';

/**
 * Marco de la versión móvil. En el celular ocupa toda la pantalla;
 * en el computador se ve como un teléfono centrado para poder mostrarla.
 */
export default function MovilLayout() {
  const { pathname } = useLocation();
  // En la toma de pedido la barra inferior la ocupa el carrito
  const conCarrito = pathname.startsWith('/movil/pedido/');
  const ultimoCliente = sessionStorage.getItem('ps_ultimo_cliente');

  return (
    <div className="movil-fondo">
      <div className="mobile">
        <Outlet />
        {!conCarrito && (
          <nav className="mtab" aria-label="Navegación móvil">
            <NavLink to="/movil" end>
              <Icono nombre="ruta" tamano={20} />
              Ruta
            </NavLink>
            <NavLink to={ultimoCliente ? `/movil/pedido/${ultimoCliente}` : '/movil/pedido'}>
              <Icono nombre="pedidos" tamano={20} />
              Pedido
            </NavLink>
            <NavLink to="/movil/catalogo">
              <Icono nombre="catalogo" tamano={20} />
              Catálogo
            </NavLink>
            <NavLink to="/movil/perfil">
              <Icono nombre="perfil" tamano={20} />
              Perfil
            </NavLink>
          </nav>
        )}
      </div>
    </div>
  );
}
