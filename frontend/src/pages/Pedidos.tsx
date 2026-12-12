import { useMemo, useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { pedidosApi, reportesApi } from '../api/servicios.ts';
import Icono from '../components/Icono.tsx';
import { Barra, Cargando, ESTADOS, EstadoChip, Mensaje, diaDe, exportarCsv, fechaCorta, nombreCorto, pesos, sumarDias } from '../components/comunes.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useApi } from '../hooks/useApi.ts';
import type { EstadoPedido } from '../types/modelos.ts';

/** '' es la pestaña "Todos". */
type FiltroEstado = EstadoPedido | '';

const esEstado = (valor: string): valor is EstadoPedido => valor in ESTADOS;

const PESTANAS: { estado: FiltroEstado; texto: string }[] = [
  { estado: '', texto: 'Todos' },
  { estado: 'PENDIENTE', texto: 'Pendientes' },
  { estado: 'ALISTADO', texto: 'En alistamiento' },
  { estado: 'DESPACHADO', texto: 'En ruta' },
  { estado: 'ENTREGADO', texto: 'Entregados' },
  { estado: 'CANCELADO', texto: 'Cancelados' },
];
const POR_PAGINA = 10;

export default function Pedidos() {
  const navegar = useNavigate();
  const { tieneRol } = useAuth();
  // Los filtros viven en la URL (?estado=...&buscar=...), así se pueden compartir o recargar sin perderlos
  const [params, setParams] = useSearchParams();
  // Si alguien edita la URL con un estado que no existe (?estado=xyz), se muestra "Todos" en vez de enviarlo a la API
  const estadoUrl = params.get('estado') ?? '';
  const estado: FiltroEstado = esEstado(estadoUrl) ? estadoUrl : '';
  const buscar = params.get('buscar') ?? '';
  const { datos: pedidos, cargando, error } = useApi(() => pedidosApi.listar(estado), [estado]);
  const { datos: resumen } = useApi(reportesApi.resumen);

  const [fechaFiltro, setFechaFiltro] = useState('todas');
  const [vendedor, setVendedor] = useState('');
  const [zona, setZona] = useState('');
  const [pagina, setPagina] = useState(1);

  /** Cambia un parámetro de la URL sin perder los demás */
  function cambiarParam(clave: string, valor: string) {
    const nuevos = new URLSearchParams(params);
    if (valor) nuevos.set(clave, valor);
    else nuevos.delete(clave);
    setParams(nuevos);
    setPagina(1);
  }

  // useMemo: el filtrado solo se recalcula cuando cambian los pedidos o algún filtro
  const filtrados = useMemo(() => {
    if (!pedidos) return [];
    const hoy = diaDe();
    const texto = buscar.toLowerCase().replace('#', '');
    return pedidos.filter((p) => {
      if (vendedor && p.vendedor !== vendedor) return false;
      if (zona && p.cliente.zona !== zona) return false;
      if (fechaFiltro === 'hoy' && diaDe(p.fecha) !== hoy) return false;
      if (fechaFiltro === 'semana' && diaDe(p.fecha) < sumarDias(hoy, -6)) return false;
      if (texto && !String(p.id).includes(texto) && !p.cliente.nombre.toLowerCase().includes(texto)) return false;
      return true;
    });
  }, [pedidos, buscar, vendedor, zona, fechaFiltro]);

  const vendedores = [...new Set(pedidos?.map((p) => p.vendedor))].sort();
  const zonas = [...new Set(pedidos?.map((p) => p.cliente.zona))].sort();
  const paginas = Math.max(1, Math.ceil(filtrados.length / POR_PAGINA));
  const visibles = filtrados.slice((pagina - 1) * POR_PAGINA, pagina * POR_PAGINA);
  const cuenta = (e: FiltroEstado) => (e ? resumen?.porEstado[e] : resumen?.totalPedidos);

  function exportar() {
    exportarCsv(
      `pedidos-${diaDe()}`,
      filtrados.map((p) => ({
        Numero: p.id,
        Fecha: fechaCorta(p.fecha),
        Cliente: p.cliente.nombre,
        Zona: p.cliente.zona,
        Vendedor: p.vendedor,
        Productos: p.detalles.reduce((s, d) => s + d.cantidad, 0),
        Total: p.total,
        Estado: ESTADOS[p.estado].texto,
      })),
    );
  }

  return (
    <>
      <Barra titulo="Pedidos">
        <form className="search" role="search" onSubmit={(e) => e.preventDefault()}>
          <Icono nombre="buscar" tamano={16} />
          <input value={buscar} onChange={(e) => cambiarParam('buscar', e.target.value)} placeholder="Buscar por número o cliente" aria-label="Buscar por número o cliente" />
        </form>
        {tieneRol('VENDEDOR', 'GERENTE') && (
          <Link className="btn pri" to="/pedidos/nuevo">
            <Icono nombre="mas" tamano={16} /> Nuevo pedido
          </Link>
        )}
      </Barra>
      <div className="content">
        {/* Las pestañas muestran cuántos pedidos hay en cada estado */}
        <div className="tabs" role="tablist">
          {PESTANAS.map((t) => (
            <button key={t.estado} role="tab" aria-selected={estado === t.estado} className={estado === t.estado ? 'on' : ''} onClick={() => cambiarParam('estado', t.estado)}>
              {t.texto}
              {resumen && ` (${cuenta(t.estado)})`}
            </button>
          ))}
        </div>

        <div className="filters">
          <select value={fechaFiltro} onChange={(e) => { setFechaFiltro(e.target.value); setPagina(1); }} aria-label="Fecha">
            <option value="todas">Fecha: todas</option>
            <option value="hoy">Fecha: hoy</option>
            <option value="semana">Fecha: últimos 7 días</option>
          </select>
          <select value={vendedor} onChange={(e) => { setVendedor(e.target.value); setPagina(1); }} aria-label="Vendedor">
            <option value="">Vendedor: todos</option>
            {vendedores.map((v) => <option key={v} value={v}>{v}</option>)}
          </select>
          <select value={zona} onChange={(e) => { setZona(e.target.value); setPagina(1); }} aria-label="Zona">
            <option value="">Zona: todas</option>
            {zonas.map((z) => <option key={z} value={z}>{z}</option>)}
          </select>
          <button className="btn" style={{ marginLeft: 'auto' }} onClick={exportar} disabled={!filtrados.length}>
            <Icono nombre="descargar" tamano={16} /> Exportar
          </button>
        </div>

        <Mensaje>{error}</Mensaje>
        <div className="card flush">
          {cargando ? (
            <div style={{ padding: '0 16px' }}><Cargando /></div>
          ) : (
            <div className="tabla-scroll">
              <table>
                <thead>
                  <tr>
                    <th>N.º</th><th>Fecha</th><th>Cliente</th><th>Zona</th><th>Vendedor</th>
                    <th className="num">Productos</th><th className="num">Total</th><th>Estado</th>
                  </tr>
                </thead>
                <tbody>
                  {visibles.map((p) => (
                    <tr key={p.id} className="go" onClick={() => navegar(`/pedidos/${p.id}`)}>
                      <td><Link to={`/pedidos/${p.id}`} onClick={(e) => e.stopPropagation()}>#{p.id}</Link></td>
                      <td>{fechaCorta(p.fecha)}</td>
                      <td>{p.cliente.nombre}</td>
                      <td>{p.cliente.zona}</td>
                      <td>{nombreCorto(p.vendedor)}</td>
                      <td className="num">{p.detalles.reduce((s, d) => s + d.cantidad, 0)}</td>
                      <td className="num">{pesos(p.total)}</td>
                      <td><EstadoChip estado={p.estado} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {filtrados.length === 0 && <p className="vacio">No hay pedidos con esos filtros.</p>}
            </div>
          )}
          {filtrados.length > 0 && (
            <div className="pie-tabla">
              <span>
                Mostrando {(pagina - 1) * POR_PAGINA + 1}–{Math.min(pagina * POR_PAGINA, filtrados.length)} de {filtrados.length}
              </span>
              <div className="paginas">
                <button onClick={() => setPagina(pagina - 1)} disabled={pagina === 1} aria-label="Página anterior">‹</button>
                {Array.from({ length: paginas }, (_, i) => i + 1).map((n) => (
                  <button key={n} className={n === pagina ? 'on' : ''} onClick={() => setPagina(n)}>{n}</button>
                ))}
                <button onClick={() => setPagina(pagina + 1)} disabled={pagina === paginas} aria-label="Página siguiente">›</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
