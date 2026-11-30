import { Link } from 'react-router-dom';
import { Logo } from '../components/Icono.jsx';

export default function NoEncontrada() {
  return (
    <div className="login" style={{ alignItems: 'center', justifyContent: 'center' }}>
      <div className="card lbox" style={{ textAlign: 'center', alignItems: 'center' }}>
        <Logo tamano={40} />
        <h2>Página no encontrada</h2>
        <p className="note">La dirección que escribiste no existe en PedidosSur.</p>
        <div className="row" style={{ justifyContent: 'center' }}>
          <Link className="btn" to="/">Ver el proyecto</Link>
          <Link className="btn pri" to="/inicio">Ir al inicio</Link>
        </div>
      </div>
    </div>
  );
}
