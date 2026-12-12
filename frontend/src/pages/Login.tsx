import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { mensajeDeError } from '../api/http.ts';
import { Mensaje } from '../components/comunes.tsx';
import Ilustracion from '../components/Ilustracion.tsx';
import { Logo } from '../components/Icono.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import type { Usuario } from '../types/modelos.ts';

const DEMO = [
  { correo: 'gerente@pedidossur.co', rol: 'Gerencia' },
  { correo: 'vendedor@pedidossur.co', rol: 'Vendedor' },
  { correo: 'bodega@pedidossur.co', rol: 'Bodega' },
];

/** Los vendedores en el celular van directo a su ruta; los demás, al panel. */
const destinoPara = (usuario: Usuario) => (usuario.rol === 'VENDEDOR' && window.innerWidth < 768 ? '/movil' : '/inicio');

export default function Login() {
  const { usuario, login } = useAuth();
  const navegar = useNavigate();
  const ubicacion = useLocation();

  // useState: cada campo del formulario y el estado del envío
  const [correo, setCorreo] = useState('');
  const [clave, setClave] = useState('');
  const [recordar, setRecordar] = useState(true);
  const [olvido, setOlvido] = useState(false);
  const [aMovil, setAMovil] = useState(ubicacion.state?.desde === '/movil');
  const [enviando, setEnviando] = useState(false);
  const [error, setError] = useState('');

  if (usuario) return <Navigate to={destinoPara(usuario)} replace />;

  async function enviar(e: FormEvent) {
    e.preventDefault();
    setEnviando(true);
    setError('');
    try {
      const u = await login(correo, clave, recordar);
      // Vuelve a la página que intentaba abrir antes de que le pidieran iniciar sesión
      navegar(aMovil ? '/movil' : (ubicacion.state?.desde ?? destinoPara(u)), { replace: true });
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  }

  return (
    <div className="login">
      <div className="l">
        <form className="lbox" onSubmit={enviar}>
          <Link to="/" className="logo">
            <Logo />
            PedidosSur
          </Link>
          <h2>Iniciar sesión</h2>
          <p className="sub">Ingresa con el usuario que te asignó la distribuidora.</p>
          <label className="field">
            Correo o usuario
            <input type="email" value={correo} onChange={(e) => setCorreo(e.target.value)} placeholder="usuario@pedidossur.co" required autoFocus autoComplete="username" />
          </label>
          <label className="field">
            Contraseña
            <input type="password" value={clave} onChange={(e) => setClave(e.target.value)} required minLength={6} autoComplete="current-password" />
          </label>
          <div className="fila">
            <label className="check">
              <input type="checkbox" checked={recordar} onChange={(e) => setRecordar(e.target.checked)} />
              Recordarme
            </label>
            <button type="button" onClick={() => setOlvido(!olvido)}>
              ¿Olvidaste tu contraseña?
            </button>
          </div>
          {olvido && <Mensaje tipo="info">Pídele a la gerencia que restablezca tu contraseña. Por seguridad no se envía por correo.</Mensaje>}
          <Mensaje>{error}</Mensaje>
          <button className="btn pri big" disabled={enviando}>
            {enviando ? 'Ingresando…' : 'Entrar'}
          </button>
          <p className="note">
            ¿Eres vendedor? En el celular verás la versión de ruta.{' '}
            <button type="button" className="enlace-azul sin-boton" onClick={() => setAMovil(true)}>
              Ver versión móvil
            </button>
          </p>
          {aMovil && <Mensaje tipo="info">Al entrar se abrirá la versión móvil del vendedor.</Mensaje>}
          <div className="demo">
            <span>Usuarios de prueba (contraseña Sur2026*). Toca uno para llenar el formulario:</span>
            <div>
              {DEMO.map((d) => (
                <button
                  key={d.correo}
                  type="button"
                  className="chip info"
                  onClick={() => {
                    setCorreo(d.correo);
                    setClave('Sur2026*');
                  }}
                >
                  {d.rol}
                </button>
              ))}
            </div>
          </div>
        </form>
      </div>
      <div className="r">
        <Ilustracion />
        <div className="leyenda-login">
          <h2>Ningún pedido se pierde</h2>
          <p>Oficina, bodega y vendedores ven el mismo inventario y el mismo estado de cada pedido, en tiempo real.</p>
        </div>
      </div>
    </div>
  );
}
