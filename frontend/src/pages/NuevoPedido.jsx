import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { mensajeDeError } from '../api/http.js';
import { clientesApi, pedidosApi, productosApi } from '../api/servicios.js';
import Icono from '../components/Icono.jsx';
import { Barra, Cantidad, Cargando, Mensaje, MiniaturaProducto, diaDe, pesos, sumarDias } from '../components/comunes.jsx';
import { useApi } from '../hooks/useApi.js';
import { useCarrito } from '../hooks/useCarrito.js';

export default function NuevoPedido() {
  const navegar = useNavigate();
  const { datos: clientes } = useApi(clientesApi.listar);
  const { datos: productos, cargando } = useApi(() => productosApi.listar(), []);
  // Hook propio basado en useReducer (ver hooks/useCarrito.js)
  const carrito = useCarrito();

  const [clienteId, setClienteId] = useState('');
  const [texto, setTexto] = useState('');
  const [categoria, setCategoria] = useState('');
  const [fechaEntrega, setFechaEntrega] = useState(sumarDias(diaDe(), 1));
  const [observaciones, setObservaciones] = useState('');
  const [error, setError] = useState('');
  const [guardando, setGuardando] = useState(false);

  const cliente = clientes?.find((c) => c.id === Number(clienteId));
  const activos = productos?.filter((p) => p.activo) ?? [];
  const categorias = [...new Set(activos.map((p) => p.categoria))].sort();
  const visibles = activos.filter(
    (p) =>
      (!categoria || p.categoria === categoria) &&
      (!texto || `${p.nombre} ${p.codigo}`.toLowerCase().includes(texto.toLowerCase())),
  );

  async function confirmar() {
    setGuardando(true);
    setError('');
    try {
      const pedido = await pedidosApi.crear({
        clienteId: Number(clienteId),
        fechaEntrega,
        observaciones: observaciones.trim() || undefined,
        items: carrito.lineas.map((l) => ({ productoId: l.producto.id, cantidad: l.cantidad })),
      });
      carrito.vaciar();
      navegar(`/pedidos/${pedido.id}`); // navegación programática al detalle recién creado
    } catch (err) {
      setError(mensajeDeError(err));
    } finally {
      setGuardando(false);
    }
  }

  return (
    <>
      <Barra titulo="Nuevo pedido" volver="/pedidos" />
      <div className="content">
        <div className="row arriba">
          {/* Columna izquierda: los pasos numerados */}
          <div className="col f2">
            <section className="card">
              <h3>1. Cliente</h3>
              <div className="rejilla">
                <label className="field" style={{ gridColumn: 'span 2' }}>
                  Buscar cliente
                  <select value={clienteId} onChange={(e) => setClienteId(e.target.value)}>
                    <option value="">Selecciona un cliente…</option>
                    {clientes?.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.nombre} — {c.direccion}, {c.municipio}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="field">
                  Zona de reparto
                  <div className="input" style={{ display: 'flex', alignItems: 'center' }}>
                    {cliente ? cliente.zona : '—'}
                  </div>
                </div>
              </div>
            </section>

            <section className="card">
              <h3>2. Productos</h3>
              <div className="filters" style={{ marginBottom: 6 }}>
                <div className="search" style={{ flex: 1, width: 'auto' }}>
                  <Icono nombre="buscar" tamano={16} />
                  <input value={texto} onChange={(e) => setTexto(e.target.value)} placeholder="Buscar producto o código" aria-label="Buscar producto" />
                </div>
                <select value={categoria} onChange={(e) => setCategoria(e.target.value)} aria-label="Categoría">
                  <option value="">Categoría: todas</option>
                  {categorias.map((c) => <option key={c}>{c}</option>)}
                </select>
              </div>
              {cargando && <Cargando />}
              {visibles.map((p) => {
                const poco = p.stock > 0 && p.stock <= p.stockMinimo;
                return (
                  <div className="prod" key={p.id}>
                    <MiniaturaProducto producto={p} />
                    <div className="t">
                      {p.nombre}
                      {/* Si queda poco, el texto cambia a naranja para avisar antes de vender lo que no hay */}
                      <small className={poco || p.stock === 0 ? 'warn' : ''}>
                        {p.stock === 0 ? 'Agotado' : poco ? `Quedan ${p.stock} und` : `Disponible: ${p.stock} und`} · {pesos(p.precio)}
                      </small>
                    </div>
                    {p.stock === 0 ? (
                      <span className="chip warn">Sin stock</span>
                    ) : (
                      <Cantidad valor={carrito.cantidadDe(p.id)} max={p.stock} onMas={() => carrito.sumar(p)} onMenos={() => carrito.restar(p)} />
                    )}
                  </div>
                );
              })}
              {!cargando && visibles.length === 0 && <p className="vacio">Ningún producto coincide con la búsqueda.</p>}
            </section>
          </div>

          {/* Columna derecha: el resumen acompaña todo el proceso */}
          <aside className="card f1" style={{ position: 'sticky', top: 76 }}>
            <h3>Resumen</h3>
            {carrito.lineas.length === 0 && <p className="note">Agrega productos con los botones + de la lista.</p>}
            {carrito.lineas.map((l) => (
              <div className="tot" key={l.producto.id}>
                <span>
                  {l.producto.nombre} × {l.cantidad}
                </span>
                <span>{pesos(l.producto.precio * l.cantidad)}</span>
              </div>
            ))}
            <div className="tot sub">
              <span>{carrito.unidades} unidades</span>
              <span>IVA incluido</span>
            </div>
            <div className="tot big">
              <span>Total</span>
              <span>{pesos(carrito.total)}</span>
            </div>
            <label className="field" style={{ margin: '12px 0' }}>
              Fecha de entrega
              <input type="date" value={fechaEntrega} min={diaDe()} onChange={(e) => setFechaEntrega(e.target.value)} />
            </label>
            <label className="field" style={{ marginBottom: 14 }}>
              Observaciones
              <textarea value={observaciones} onChange={(e) => setObservaciones(e.target.value)} placeholder="Ej.: entregar antes de las 10 a. m." />
            </label>
            <Mensaje>{error}</Mensaje>
            {!clienteId && carrito.lineas.length > 0 && <p className="note" style={{ marginBottom: 8 }}>Falta elegir el cliente.</p>}
            <button className="btn pri big" disabled={!clienteId || carrito.lineas.length === 0 || guardando} onClick={confirmar}>
              {guardando ? 'Guardando…' : 'Confirmar pedido'}
            </button>
            <Link className="btn ancho" style={{ marginTop: 8 }} to="/pedidos">
              Cancelar
            </Link>
          </aside>
        </div>
      </div>
    </>
  );
}
