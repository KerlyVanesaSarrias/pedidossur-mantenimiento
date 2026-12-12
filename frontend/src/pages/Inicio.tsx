import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { reportesApi } from '../api/servicios.ts';
import { Barras } from '../components/Graficos.tsx';
import Icono from '../components/Icono.tsx';
import { Barra, Cargando, EstadoChip, Kpi, Mensaje, nombreCorto, pesos, pesosCorto } from '../components/comunes.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useApi } from '../hooks/useApi.ts';

/** Variación frente a ayer: "+12 % vs. ayer" */
function variacion(hoy: number, ayer: number) {
  if (!ayer) return hoy ? 'Primer movimiento del día' : 'Sin movimiento todavía';
  const v = Math.round((100 * (hoy - ayer)) / ayer);
  return `${v >= 0 ? '+' : ''}${v} % vs. ayer`;
}

export default function Inicio() {
  const { usuario } = useAuth();
  const navegar = useNavigate();
  const [buscar, setBuscar] = useState('');
  // useEffect (dentro de useApi): pide el resumen apenas se abre la página
  const { datos, cargando, error } = useApi(reportesApi.resumen);

  const buscador = (
    <form
      className="search"
      role="search"
      onSubmit={(e) => {
        e.preventDefault();
        navegar(`/pedidos?buscar=${encodeURIComponent(buscar.trim())}`);
      }}
    >
      <Icono nombre="buscar" tamano={16} />
      <input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar pedido o cliente" aria-label="Buscar pedido o cliente" />
    </form>
  );

  return (
    <>
      <Barra titulo={`Hola, ${usuario?.nombre.split(' ')[0] ?? ''}`}>
        {buscador}
        <Link to="/inventario" className="bell" title="Productos con stock bajo" aria-label="Alertas de stock">
          <Icono nombre="campana" />
          {datos && datos.bajoStock.length > 0 && <span>{datos.bajoStock.length}</span>}
        </Link>
      </Barra>
      <div className="content">
        <Mensaje>{error}</Mensaje>
        {cargando && <Cargando texto="Cargando indicadores…" />}
        {datos && (
          <>
            {/* Las cuatro preguntas que el gerente se hace cada mañana */}
            <div className="kpis">
              <Kpi etiqueta="Pedidos de hoy" valor={datos.hoy.pedidos} nota={variacion(datos.hoy.pedidos, datos.hoy.pedidosAyer)} alerta={datos.hoy.pedidos < datos.hoy.pedidosAyer} a="/pedidos" />
              <Kpi etiqueta="Ventas del día" valor={pesosCorto(datos.hoy.ventas)} nota={variacion(datos.hoy.ventas, datos.hoy.ventasAyer)} alerta={datos.hoy.ventas < datos.hoy.ventasAyer} />
              <Kpi
                etiqueta="Pendientes por despachar"
                valor={datos.porDespachar}
                nota={datos.demorados ? `${datos.demorados} con más de 24 h` : 'Ninguno con más de 24 h'}
                alerta={datos.demorados > 0}
                a="/pedidos?estado=PENDIENTE"
              />
              <Kpi
                etiqueta="Productos con stock bajo"
                valor={datos.bajoStock.length}
                nota={datos.bajoStock.length ? 'Revisar inventario' : 'Todo por encima del mínimo'}
                alerta={datos.bajoStock.length > 0}
                destacar={datos.bajoStock.length > 0}
                a="/inventario"
              />
            </div>

            <div className="row arriba">
              <div className="card flush f2">
                <div className="cab">
                  <h3>Últimos pedidos</h3>
                  <Link className="btn" to="/pedidos">
                    Ver todos
                  </Link>
                </div>
                <div className="tabla-scroll">
                  <table>
                    <thead>
                      <tr><th>N.º</th><th>Cliente</th><th>Vendedor</th><th className="num">Total</th><th>Estado</th></tr>
                    </thead>
                    <tbody>
                      {datos.ultimos.map((p) => (
                        <tr key={p.id} className="go" onClick={() => navegar(`/pedidos/${p.id}`)}>
                          <td>#{p.id}</td>
                          <td>{p.cliente.nombre}</td>
                          <td>{nombreCorto(p.vendedor)}</td>
                          <td className="num">{pesos(p.total)}</td>
                          <td><EstadoChip estado={p.estado} /></td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              <div className="card f1">
                <h3>Alertas de stock</h3>
                {datos.bajoStock.length === 0 && <p className="note">Todo el inventario está por encima del mínimo.</p>}
                {datos.bajoStock.slice(0, 5).map((p) => (
                  <div className="alert" key={p.id}>
                    <span>
                      {p.nombre}
                      <small>{p.stock === 0 ? 'Agotado' : `Quedan ${p.stock} · mínimo ${p.stockMinimo}`}</small>
                    </span>
                    <div className="bar" title={`${p.stock} de ${p.stockMinimo}`}>
                      <i style={{ width: `${Math.max(4, (100 * p.stock) / p.stockMinimo)}%` }} />
                    </div>
                  </div>
                ))}
                <Link className="btn ancho" style={{ marginTop: 12 }} to="/inventario">
                  Ir a inventario
                </Link>
              </div>
            </div>

            <div className="card">
              <div className="cab">
                <h3>Ventas de la semana</h3>
                <span className="note">Total: {pesos(datos.semana.reduce((s, d) => s + d.ventas, 0))}</span>
              </div>
              <Barras datos={datos.semana} />
            </div>
          </>
        )}
      </div>
    </>
  );
}
