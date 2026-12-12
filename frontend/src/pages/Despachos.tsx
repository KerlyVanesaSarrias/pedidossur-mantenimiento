import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { mensajeDeError } from '../api/http.ts';
import { despachosApi } from '../api/servicios.ts';
import { Barra, Cargando, EstadoChip, Mensaje, pesos } from '../components/comunes.tsx';
import { useApi } from '../hooks/useApi.ts';
import type { Aviso, Ruta } from '../types/modelos.ts';

const hoyTexto = () => {
  const t = new Date().toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' });
  return t[0].toUpperCase() + t.slice(1);
};

export default function Despachos() {
  // Si se llega desde el detalle de un pedido, ese pedido aparece ya seleccionado
  const { state } = useLocation();
  const { datos, cargando, error, recargar } = useApi(despachosApi.tablero);
  const [seleccion, setSeleccion] = useState(() => new Set<number>(state?.seleccion ?? []));
  const [rutaId, setRutaId] = useState('');
  const [aviso, setAviso] = useState<Aviso>({ tipo: 'ok', texto: '' });
  const [enviando, setEnviando] = useState(false);

  function alternar(id: number) {
    const nueva = new Set(seleccion);
    nueva.has(id) ? nueva.delete(id) : nueva.add(id);
    setSeleccion(nueva);
  }

  // Sugiere la ruta que cubre la zona del primer pedido seleccionado
  const primero = datos?.sinAsignar.find((p) => seleccion.has(p.id));
  const sugerida = primero && datos?.rutas.find((r) => r.zonas.includes(primero.cliente.zona));
  // El <select> entrega el id como texto; la API lo recibe como número
  const rutaElegida = Number(rutaId || sugerida?.id || 0);

  async function asignar() {
    setEnviando(true);
    try {
      const r = await despachosApi.asignar(rutaElegida, [...seleccion]);
      setAviso({ tipo: 'ok', texto: `${r.asignados} pedido(s) asignados a ${r.ruta}` });
      setSeleccion(new Set());
      setRutaId('');
      recargar();
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeDeError(err) });
    } finally {
      setEnviando(false);
    }
  }

  async function salida(ruta: Ruta) {
    if (!confirm(`¿Confirmas la salida de ${ruta.nombre}? Los pedidos alistados quedarán "en ruta".`)) return;
    try {
      const r = await despachosApi.salida(ruta.id);
      setAviso({ tipo: 'ok', texto: `${ruta.nombre} salió con ${r.despachados} pedido(s)` });
      recargar();
    } catch (err) {
      setAviso({ tipo: 'error', texto: mensajeDeError(err) });
    }
  }

  return (
    <>
      <Barra titulo="Despachos" extra={<span className="chip">{hoyTexto()}</span>}>
        <button className="btn pri" onClick={() => window.print()} disabled={!datos}>
          Generar planilla
        </button>
      </Barra>
      <div className="content no-print">
        <Mensaje>{error}</Mensaje>
        <Mensaje tipo={aviso.tipo}>{aviso.texto}</Mensaje>
        {cargando && !datos && <Cargando />}
        {datos && (
          <div className="row arriba">
            {/* Izquierda: pedidos que aún no tienen ruta */}
            <section className="card f1">
              <h3>Pedidos sin asignar ({datos.sinAsignar.length})</h3>
              {datos.sinAsignar.length === 0 && <p className="note">Todos los pedidos de bodega tienen ruta.</p>}
              <div className="lista-check">
                {datos.sinAsignar.map((p) => (
                  <label key={p.id}>
                    <input type="checkbox" checked={seleccion.has(p.id)} onChange={() => alternar(p.id)} />
                    <span className="t">
                      #{p.id} · {p.cliente.nombre} · {p.cliente.zona}
                      <small>{pesos(p.total)} · entrega {p.fechaEntrega ?? 'sin fecha'}</small>
                    </span>
                    <EstadoChip estado={p.estado} />
                  </label>
                ))}
              </div>
              {datos.sinAsignar.length > 0 && (
                <div className="col" style={{ gap: 8, marginTop: 12 }}>
                  <select className="input" value={rutaElegida || ''} onChange={(e) => setRutaId(e.target.value)} aria-label="Ruta">
                    <option value="">Elige la ruta…</option>
                    {datos.rutas.map((r) => (
                      <option key={r.id} value={r.id}>{r.nombre} ({r.zonas})</option>
                    ))}
                  </select>
                  <button className="btn pri ancho" disabled={!seleccion.size || !rutaElegida || enviando} onClick={asignar}>
                    Asignar {seleccion.size || ''} seleccionado{seleccion.size === 1 ? '' : 's'} a ruta
                  </button>
                </div>
              )}
            </section>

            {/* Derecha: las rutas del día con su avance y el mapa */}
            <div className="col f2">
              <div className="rutas">
                {datos.rutas.map((r) => {
                  const alistados = r.pedidos.filter((p) => p.estado === 'ALISTADO').length;
                  return (
                    <article className="route" key={r.id}>
                      <h4>{r.nombre}</h4>
                      <small>Camión {r.placa} · Conductor: {r.conductor}</small>
                      <span className="note" style={{ marginTop: 4 }}>
                        {r.total} pedidos · {r.entregados} entregados · {pesos(r.valor)}
                      </span>
                      <div className="bar ancho" role="progressbar" aria-valuenow={r.entregados} aria-valuemax={r.total}>
                        <i style={{ width: `${r.total ? (100 * r.entregados) / r.total : 0}%` }} />
                      </div>
                      <ul>
                        {r.pedidos.map((p) => (
                          <li key={p.id}>
                            <Link to={`/pedidos/${p.id}`}>#{p.id} {p.cliente.nombre}</Link>
                            <EstadoChip estado={p.estado} />
                          </li>
                        ))}
                      </ul>
                      {alistados > 0 && (
                        <button className="btn chico" style={{ alignSelf: 'flex-start', marginTop: 6 }} onClick={() => salida(r)}>
                          Marcar salida ({alistados})
                        </button>
                      )}
                    </article>
                  );
                })}
              </div>
              <section className="card">
                <h3>Mapa de entregas</h3>
                <iframe
                  className="mapa"
                  title="Mapa de Neiva"
                  loading="lazy"
                  src="https://www.openstreetmap.org/export/embed.html?bbox=-75.3200%2C2.8900%2C-75.2400%2C2.9650&layer=mapnik"
                />
                <p className="note" style={{ marginTop: 8 }}>Neiva y alrededores. Las rutas cubren las zonas Norte, Oriente, Sur, Centro y los municipios cercanos.</p>
              </section>
            </div>
          </div>
        )}
      </div>

      {/* Planilla de despacho: solo aparece al imprimir */}
      {datos && (
        <div className="solo-impresion">
          <h2>Planilla de despacho · {hoyTexto()}</h2>
          {datos.rutas.filter((r) => r.total).map((r) => (
            <section key={r.id} style={{ marginTop: 18 }}>
              <h3>{r.nombre} · Camión {r.placa} · {r.conductor}</h3>
              <table>
                <thead>
                  <tr><th>Pedido</th><th>Cliente</th><th>Dirección</th><th>Teléfono</th><th className="num">Total</th><th>Recibido por</th></tr>
                </thead>
                <tbody>
                  {r.pedidos.map((p) => (
                    <tr key={p.id}>
                      <td>#{p.id}</td>
                      <td>{p.cliente.nombre}</td>
                      <td>{p.cliente.direccion}, {p.cliente.municipio}</td>
                      <td>{p.cliente.telefono}</td>
                      <td className="num">{pesos(p.total)}</td>
                      <td style={{ width: 160 }} />
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          ))}
        </div>
      )}
    </>
  );
}
