import { useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { mensajeDeError } from '../api/http.ts';
import { pedidosApi } from '../api/servicios.ts';
import Icono from '../components/Icono.tsx';
import { Barra, Cargando, EstadoChip, Mensaje, fecha, hora, pesos } from '../components/comunes.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useApi } from '../hooks/useApi.ts';
import type { EstadoPedido } from '../types/modelos.ts';

// Mismo flujo que valida el backend
const SIGUIENTE: Record<EstadoPedido, EstadoPedido[]> = {
  PENDIENTE: ['ALISTADO', 'CANCELADO'],
  ALISTADO: ['DESPACHADO', 'CANCELADO'],
  DESPACHADO: ['ENTREGADO'],
  ENTREGADO: [],
  CANCELADO: [],
};
const ACCION: Partial<Record<EstadoPedido, string>> = { ALISTADO: 'Marcar alistado', DESPACHADO: 'Marcar en ruta', ENTREGADO: 'Marcar entregado', CANCELADO: 'Cancelar pedido' };

// Los pasos de la línea de tiempo, como el seguimiento de un envío
const PASOS: { estado: EstadoPedido; texto: string }[] = [
  { estado: 'PENDIENTE', texto: 'Recibido' },
  { estado: 'ALISTADO', texto: 'En alistamiento' },
  { estado: 'DESPACHADO', texto: 'En ruta' },
  { estado: 'ENTREGADO', texto: 'Entregado' },
];

const fechaDia = (dia: string) => new Date(`${dia}T12:00:00`).toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });

export default function DetallePedido() {
  // parámetro dinámico de la ruta /pedidos/:id; useParams lo da como texto, la API lo quiere como número
  const id = Number(useParams().id);
  const navegar = useNavigate();
  const { tieneRol } = useAuth();
  const { datos: pedido, cargando, error, setDatos } = useApi(() => pedidosApi.obtener(id), [id]);
  const [aviso, setAviso] = useState('');
  const [enviando, setEnviando] = useState(false);

  async function cambiar(estado: EstadoPedido) {
    if (estado === 'CANCELADO' && !confirm('¿Cancelar el pedido? Las unidades vuelven al inventario.')) return;
    setEnviando(true);
    try {
      setDatos(await pedidosApi.cambiarEstado(id, estado));
      setAviso('');
    } catch (err) {
      setAviso(mensajeDeError(err));
    } finally {
      setEnviando(false);
    }
  }

  if (cargando) return <div className="content"><Cargando /></div>;
  if (error || !pedido) return <div className="content"><Mensaje>{error}</Mensaje></div>;

  const cancelado = pedido.estado === 'CANCELADO';
  const indiceActual = PASOS.findIndex((p) => p.estado === pedido.estado);
  const momento = (estado: EstadoPedido) => pedido.eventos.find((e) => e.estado === estado)?.fecha;
  const puedeCambiar = tieneRol('BODEGA', 'GERENTE');
  const siguientes = puedeCambiar ? SIGUIENTE[pedido.estado] : [];
  const sinRuta = !pedido.ruta && ['PENDIENTE', 'ALISTADO'].includes(pedido.estado);
  // Solo un botón azul por pantalla: el siguiente paso natural del pedido
  const principal: EstadoPedido | 'ASIGNAR' | undefined = sinRuta && puedeCambiar ? 'ASIGNAR' : siguientes.find((e) => e !== 'CANCELADO');

  return (
    <>
      <Barra titulo={`Pedido #${pedido.id}`} volver="/pedidos" extra={<EstadoChip estado={pedido.estado} />}>
        <button className="btn" onClick={() => window.print()}>
          <Icono nombre="imprimir" tamano={16} /> Imprimir remisión
        </button>
        {siguientes.map((e) =>
          e === principal ? null : (
            <button key={e} className={`btn ${e === 'CANCELADO' ? 'peligro' : ''}`} disabled={enviando} onClick={() => cambiar(e)}>
              {ACCION[e]}
            </button>
          ),
        )}
        {principal === 'ASIGNAR' && (
          <button className="btn pri" onClick={() => navegar('/despachos', { state: { seleccion: [pedido.id] } })}>
            Asignar a despacho
          </button>
        )}
        {principal && principal !== 'ASIGNAR' && (
          <button className="btn pri" disabled={enviando} onClick={() => cambiar(principal)}>
            {ACCION[principal]}
          </button>
        )}
      </Barra>

      <div className="content">
        <Mensaje>{aviso}</Mensaje>
        {cancelado && <Mensaje>Este pedido se canceló el {fecha(momento('CANCELADO') ?? pedido.actualizado)}. Las unidades volvieron al inventario.</Mensaje>}

        {/* Línea de tiempo: completados en azul relleno, el paso actual con borde resaltado */}
        <div className="card">
          <ol className={`steps ${cancelado ? 'cancelado' : ''}`} style={{ listStyle: 'none', padding: 0 }}>
            {PASOS.map((p, i) => {
              const entregado = pedido.estado === 'ENTREGADO';
              const clase = cancelado ? '' : i < indiceActual || entregado ? 'fin' : i === indiceActual ? 'now' : '';
              const cuando = momento(p.estado);
              return (
                <li key={p.estado} className={`step ${clase}`}>
                  <b>{p.texto}</b>
                  {cuando ? hora(cuando) : ' '}
                </li>
              );
            })}
          </ol>
        </div>

        <div className="row arriba">
          <div className="card flush f2">
            <div className="cab">
              <h3>Productos</h3>
            </div>
            <div className="tabla-scroll">
              <table>
                <thead>
                  <tr><th>Código</th><th>Producto</th><th className="num">Cant.</th><th className="num">Precio</th><th className="num">Subtotal</th></tr>
                </thead>
                <tbody>
                  {pedido.detalles.map((d) => (
                    <tr key={d.id}>
                      <td>{d.producto.codigo}</td>
                      <td>{d.producto.nombre}</td>
                      <td className="num">{d.cantidad}</td>
                      <td className="num">{pesos(d.precioUnitario)}</td>
                      <td className="num">{pesos(d.subtotal)}</td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr><td colSpan={4} className="num">Total</td><td className="num">{pesos(pedido.total)}</td></tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="col f1">
            <div className="card">
              <h3>Cliente</h3>
              <p className="dato"><b>{pedido.cliente.nombre}</b></p>
              <p className="note">
                {pedido.cliente.direccion}, {pedido.cliente.municipio} · Zona {pedido.cliente.zona}
                <br />
                {pedido.cliente.contacto} · Tel. {pedido.cliente.telefono}
              </p>
            </div>
            <div className="card">
              <h3>Entrega</h3>
              <p className="note">
                Vendedor: {pedido.vendedor}
                <br />
                Fecha: {pedido.fechaEntrega ? fechaDia(pedido.fechaEntrega) : 'por definir'}
                <br />
                Ruta: {pedido.ruta ? `${pedido.ruta.nombre} · ${pedido.ruta.placa} · ${pedido.ruta.conductor}` : 'sin asignar'}
                {pedido.observaciones && (
                  <>
                    <br />
                    Obs.: {pedido.observaciones}
                  </>
                )}
              </p>
            </div>
            <div className="card">
              <h3>Historial</h3>
              <ul className="historial">
                {[...pedido.eventos].reverse().map((e) => (
                  <li key={e.id}>
                    <span>{hora(e.fecha)}</span>
                    <span>
                      <b>{e.descripcion}</b>
                      {e.usuario} · {new Date(e.fecha).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' })}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
