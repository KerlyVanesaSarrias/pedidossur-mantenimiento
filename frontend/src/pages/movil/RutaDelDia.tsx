import { useState } from 'react';
import { Link } from 'react-router-dom';
import { clientesApi, pedidosApi } from '../../api/servicios.ts';
import Icono from '../../components/Icono.tsx';
import { Cargando, Mensaje, diaDe, iniciales, pesosCorto } from '../../components/comunes.tsx';
import { useAuth } from '../../context/AuthContext.tsx';
import { useApi } from '../../hooks/useApi.ts';
import type { Usuario } from '../../types/modelos.ts';

const DIA = 24 * 60 * 60 * 1000;

/** Estado de la visita: "Listo" si ya pidió hoy, "Pendiente" si lleva una semana sin pedir, si no "Visitar". */
function estadoVisita(ultimo?: string) {
  if (!ultimo) return { texto: 'Pendiente', clase: 'warn', detalle: 'Sin pedidos este mes' };
  if (diaDe(ultimo) === diaDe()) return { texto: 'Listo', clase: 'ok', detalle: 'Pedido hoy' };
  const dias = Math.max(1, Math.round((Date.now() - new Date(ultimo).getTime()) / DIA));
  const detalle = dias === 1 ? 'Último pedido ayer' : `Último pedido hace ${dias} días`;
  return dias >= 7 ? { texto: 'Pendiente', clase: 'warn', detalle } : { texto: 'Visitar', clase: '', detalle };
}

export default function RutaDelDia() {
  // RutaPrivada garantiza la sesión en /movil
  const usuario = useAuth().usuario as Usuario;
  const { datos: clientes, cargando, error } = useApi(clientesApi.listar);
  const { datos: pedidos } = useApi(() => pedidosApi.listar(), []);
  const [buscar, setBuscar] = useState('');

  // El vendedor ve los clientes de sus zonas; el gerente, todos
  const zonas = usuario.zonas?.length ? usuario.zonas : null;
  const ruta = (clientes ?? [])
    .filter((c) => !zonas || zonas.includes(c.zona))
    .sort((a, b) => (zonas ? zonas.indexOf(a.zona) - zonas.indexOf(b.zona) : 0) || a.nombre.localeCompare(b.nombre));
  const visibles = ruta.filter((c) => !buscar || c.nombre.toLowerCase().includes(buscar.toLowerCase()));

  const hoy = diaDe();
  const deHoy = (pedidos ?? []).filter((p) => p.vendedor === usuario.nombre && diaDe(p.fecha) === hoy && p.estado !== 'CANCELADO');
  const ultimoPedido = (clienteId: number) => pedidos?.find((p) => p.cliente.id === clienteId && p.estado !== 'CANCELADO')?.fecha;

  return (
    <>
      <header className="mtop">
        <div className="av">{iniciales(usuario.nombre)}</div>
        <h2>Hola, {usuario.nombre.split(' ')[0]}</h2>
        <Link to="/movil/catalogo" className="bell" style={{ width: 32, height: 32 }} aria-label="Catálogo">
          <Icono nombre="campana" tamano={16} />
        </Link>
      </header>
      <div className="mbody">
        <div className="card" style={{ padding: 12 }}>
          <small className="note">Hoy · {zonas ? `Zonas ${zonas.join(', ')}` : 'Todas las zonas'}</small>
          <div className="resumen-dia">
            <b>{ruta.length}<span>clientes</span></b>
            <b>{deHoy.length}<span>pedidos hoy</span></b>
            <b>{pesosCorto(deHoy.reduce((s, p) => s + p.total, 0))}<span>vendido hoy</span></b>
          </div>
        </div>
        <div className="search" style={{ width: '100%', height: 40, background: 'var(--paper)' }}>
          <Icono nombre="buscar" tamano={16} />
          <input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar cliente" aria-label="Buscar cliente" />
        </div>
        <Mensaje>{error}</Mensaje>
        {cargando && <Cargando />}
        {visibles.map((c, i) => {
          const visita = estadoVisita(ultimoPedido(c.id));
          return (
            <Link key={c.id} className="mcard" to={`/movil/pedido/${c.id}`}>
              <div className="num">{i + 1}</div>
              <div className="t">
                <b>{c.nombre}</b>
                <small>
                  {c.direccion} · {visita.detalle}
                </small>
              </div>
              <span className={`chip ${visita.clase}`}>{visita.texto}</span>
            </Link>
          );
        })}
      </div>
    </>
  );
}
