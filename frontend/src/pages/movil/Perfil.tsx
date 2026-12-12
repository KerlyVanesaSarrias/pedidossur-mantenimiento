import { Link, useNavigate } from 'react-router-dom';
import Icono from '../../components/Icono.tsx';
import { iniciales } from '../../components/comunes.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import type { Rol } from '../../types/modelos.ts';

const ROL_TEXTO: Record<Rol, string> = { GERENTE: 'Gerencia', VENDEDOR: 'Vendedor en ruta', BODEGA: 'Bodega' };

export default function Perfil() {
  const { usuario, logout } = useAuth();
  const navegar = useNavigate();
  if (!usuario) return null;

  return (
    <>
      <header className="mtop"><h2>Perfil</h2></header>
      <div className="mbody">
        <div className="card" style={{ display: 'flex', gap: 14, alignItems: 'center' }}>
          <div className="av" style={{ width: 52, height: 52, fontSize: 18 }}>{iniciales(usuario.nombre)}</div>
          <div>
            <b style={{ fontSize: 16 }}>{usuario.nombre}</b>
            <p className="note">{usuario.correo}</p>
            <span className="chip info" style={{ marginTop: 6 }}>{ROL_TEXTO[usuario.rol]}</span>
          </div>
        </div>
        {usuario.zonas.length > 0 && (
          <div className="card">
            <h3>Mis zonas</h3>
            <div className="chips">{usuario.zonas.map((z) => <span key={z} className="chip">{z}</span>)}</div>
          </div>
        )}
        <Link className="btn big" to="/inicio">
          <Icono nombre="escritorio" /> Ir a la versión de escritorio
        </Link>
        <button
          className="btn big peligro"
          onClick={() => {
            logout();
            navegar('/login');
          }}
        >
          <Icono nombre="salir" /> Cerrar sesión
        </button>
      </div>
    </>
  );
}
