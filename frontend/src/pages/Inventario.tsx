import { useState, type FormEvent } from 'react';
import { mensajeDeError } from '../api/http.ts';
import { inventarioApi, productosApi } from '../api/servicios.ts';
import Icono from '../components/Icono.tsx';
import Modal from '../components/Modal.tsx';
import { Barra, Cargando, Kpi, Mensaje, cuando, fecha, pesos, pesosCorto } from '../components/comunes.tsx';
import { useAuth } from '../context/AuthContext.tsx';
import { useApi } from '../hooks/useApi.ts';
import type { CambioCampo, EstadoStock, Existencia, Movimiento, TipoMovimiento } from '../types/modelos.ts';

// Estado de cada ventana. Los números se guardan como texto porque así los entrega el <input>.
interface FormMovimiento {
  tipo: TipoMovimiento;
  productoId: string;
  cantidad: string;
  motivo: string;
  error?: string;
}

interface FormProducto {
  codigo: string;
  nombre: string;
  categoria: string;
  precio: string;
  stock: string;
  stockMinimo: string;
  error?: string;
}

interface Kardex {
  producto: Existencia;
  movimientos: Movimiento[] | null;
  error?: string;
}

const ESTADO_STOCK: Record<EstadoStock, { texto: string; clase: string }> = {
  NORMAL: { texto: 'Normal', clase: 'ok' },
  BAJO: { texto: 'Stock bajo', clase: 'warn' },
  AGOTADO: { texto: 'Agotado', clase: 'warn' },
};
const MOTIVOS: Record<TipoMovimiento, string[]> = {
  ENTRADA: ['Compra a proveedor', 'Devolución de cliente', 'Ajuste de inventario'],
  SALIDA: ['Producto averiado', 'Producto vencido', 'Ajuste de inventario'],
};
const PRODUCTO_VACIO: FormProducto = { codigo: '', nombre: '', categoria: '', precio: '', stock: '0', stockMinimo: '10' };

export default function Inventario() {
  const { tieneRol } = useAuth();
  const puedeMover = tieneRol('BODEGA', 'GERENTE');
  const { datos, cargando, error, recargar } = useApi(inventarioApi.existencias);

  const [buscar, setBuscar] = useState('');
  const [categoria, setCategoria] = useState('');
  const [estado, setEstado] = useState('');
  const [aviso, setAviso] = useState('');
  // Qué ventana está abierta: movimiento, producto nuevo o kardex
  const [movimiento, setMovimiento] = useState<FormMovimiento | null>(null);
  const [nuevo, setNuevo] = useState<FormProducto | null>(null);
  const [kardex, setKardex] = useState<Kardex | null>(null);

  const productos = datos?.productos ?? [];
  const categorias = [...new Set(productos.map((p) => p.categoria))].sort();
  const visibles = productos.filter(
    (p) =>
      (!categoria || p.categoria === categoria) &&
      (!estado || p.estado === estado) &&
      (!buscar || `${p.nombre} ${p.codigo}`.toLowerCase().includes(buscar.toLowerCase())),
  );

  async function guardarMovimiento(e: FormEvent) {
    e.preventDefault();
    if (!movimiento) return;
    try {
      // Antes se enviaba ...movimiento completo, incluido el texto del error anterior; ahora solo lo que pide la API
      const m = await inventarioApi.registrar({
        tipo: movimiento.tipo,
        productoId: Number(movimiento.productoId),
        cantidad: Number(movimiento.cantidad),
        motivo: movimiento.motivo,
      });
      setAviso(`${m.tipo === 'ENTRADA' ? 'Entrada' : 'Salida'} registrada: ${m.cantidad} und de ${m.producto.nombre}`);
      setMovimiento(null);
      recargar();
    } catch (err) {
      setMovimiento({ ...movimiento, error: mensajeDeError(err) });
    }
  }

  async function guardarProducto(e: FormEvent) {
    e.preventDefault();
    if (!nuevo) return;
    try {
      const p = await productosApi.crear({
        codigo: nuevo.codigo,
        nombre: nuevo.nombre,
        categoria: nuevo.categoria,
        precio: Number(nuevo.precio),
        stock: Number(nuevo.stock),
        stockMinimo: Number(nuevo.stockMinimo),
      });
      setAviso(`Producto ${p.nombre} creado`);
      setNuevo(null);
      recargar();
    } catch (err) {
      setNuevo({ ...nuevo, error: mensajeDeError(err) });
    }
  }

  async function verKardex(producto: Existencia) {
    setKardex({ producto, movimientos: null });
    try {
      setKardex({ producto, movimientos: await inventarioApi.movimientos(producto.id) });
    } catch (err) {
      setKardex({ producto, movimientos: [], error: mensajeDeError(err) });
    }
  }

  const abrirMovimiento = (tipo: TipoMovimiento) => setMovimiento({ tipo, productoId: '', cantidad: '', motivo: MOTIVOS[tipo][0] });
  const cambiarNuevo = (e: CambioCampo) => setNuevo((actual) => actual && { ...actual, [e.target.name]: e.target.value });

  return (
    <>
      <Barra titulo="Inventario">
        <div className="search" role="search">
          <Icono nombre="buscar" tamano={16} />
          <input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar producto o código" aria-label="Buscar producto o código" />
        </div>
        {puedeMover && (
          <>
            <button className="btn" onClick={() => abrirMovimiento('SALIDA')}>Registrar salida</button>
            <button className="btn pri" onClick={() => abrirMovimiento('ENTRADA')}>
              <Icono nombre="mas" tamano={16} /> Registrar entrada
            </button>
          </>
        )}
      </Barra>
      <div className="content">
        <Mensaje>{error}</Mensaje>
        <Mensaje tipo="ok">{aviso}</Mensaje>
        {cargando && !datos && <Cargando />}
        {datos && (
          <>
            <div className="kpis">
              <Kpi etiqueta="Referencias activas" valor={datos.indicadores.referencias} />
              <Kpi etiqueta="Con stock bajo" valor={datos.indicadores.stockBajo} destacar={datos.indicadores.stockBajo > 0} />
              <Kpi etiqueta="Agotadas" valor={datos.indicadores.agotadas} destacar={datos.indicadores.agotadas > 0} />
              <Kpi etiqueta="Valor del inventario" valor={pesosCorto(datos.indicadores.valor)} nota="Disponible + reservado, a precio de venta" />
            </div>

            <div className="filters">
              <select value={categoria} onChange={(e) => setCategoria(e.target.value)} aria-label="Categoría">
                <option value="">Categoría: todas</option>
                {categorias.map((c) => <option key={c}>{c}</option>)}
              </select>
              <select value={estado} onChange={(e) => setEstado(e.target.value)} aria-label="Estado">
                <option value="">Estado: todos</option>
                <option value="NORMAL">Normal</option>
                <option value="BAJO">Stock bajo</option>
                <option value="AGOTADO">Agotado</option>
              </select>
              {puedeMover && (
                <button className="btn" style={{ marginLeft: 'auto' }} onClick={() => setNuevo(PRODUCTO_VACIO)}>
                  Nuevo producto
                </button>
              )}
            </div>

            <div className="card flush">
              <div className="tabla-scroll">
                <table>
                  <thead>
                    <tr>
                      <th>Código</th><th>Producto</th><th>Categoría</th><th className="num">Precio</th>
                      <th className="num">Disponible</th><th className="num">Reservado</th><th className="num">Mínimo</th>
                      <th>Estado</th><th>Último mov.</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visibles.map((p) => (
                      <tr key={p.id} className="go" onClick={() => verKardex(p)} title="Ver movimientos">
                        <td>{p.codigo}</td>
                        <td>{p.nombre}</td>
                        <td>{p.categoria}</td>
                        <td className="num">{pesos(p.precio)}</td>
                        <td className="num">{p.disponible}</td>
                        <td className="num">{p.reservado}</td>
                        <td className="num">{p.minimo}</td>
                        <td><span className={`chip ${ESTADO_STOCK[p.estado].clase}`}>{ESTADO_STOCK[p.estado].texto}</span></td>
                        <td>{cuando(p.ultimoMovimiento)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {visibles.length === 0 && <p className="vacio">Ningún producto coincide con los filtros.</p>}
              </div>
            </div>
            <p className="note">
              <b>Disponible</b> son las unidades libres en bodega. <b>Reservado</b> son las que ya están comprometidas con pedidos pendientes o en alistamiento. Toca una fila para ver sus movimientos.
            </p>
          </>
        )}
      </div>

      {movimiento && (
        <Modal titulo={movimiento.tipo === 'ENTRADA' ? 'Registrar entrada' : 'Registrar salida'} onCerrar={() => setMovimiento(null)}>
          <form className="col" onSubmit={guardarMovimiento}>
            <label className="field">
              Producto
              <select value={movimiento.productoId} onChange={(e) => setMovimiento({ ...movimiento, productoId: e.target.value })} required>
                <option value="">Selecciona…</option>
                {productos.map((p) => (
                  <option key={p.id} value={p.id}>{p.nombre} · disponible {p.disponible}</option>
                ))}
              </select>
            </label>
            <label className="field">
              Cantidad (unidades)
              <input type="number" min="1" value={movimiento.cantidad} onChange={(e) => setMovimiento({ ...movimiento, cantidad: e.target.value })} required />
            </label>
            <label className="field">
              Motivo
              <select value={movimiento.motivo} onChange={(e) => setMovimiento({ ...movimiento, motivo: e.target.value })}>
                {MOTIVOS[movimiento.tipo].map((m) => <option key={m}>{m}</option>)}
              </select>
            </label>
            <Mensaje>{movimiento.error}</Mensaje>
            <button className="btn pri big">Guardar {movimiento.tipo === 'ENTRADA' ? 'entrada' : 'salida'}</button>
          </form>
        </Modal>
      )}

      {nuevo && (
        <Modal titulo="Nuevo producto" onCerrar={() => setNuevo(null)} ancho={560}>
          <form className="col" onSubmit={guardarProducto}>
            <div className="rejilla">
              <label className="field">Código<input name="codigo" value={nuevo.codigo} onChange={cambiarNuevo} placeholder="ACE-500" required /></label>
              <label className="field">Categoría
                <input name="categoria" value={nuevo.categoria} onChange={cambiarNuevo} list="categorias" required />
                <datalist id="categorias">{categorias.map((c) => <option key={c} value={c} />)}</datalist>
              </label>
            </div>
            <label className="field">Nombre<input name="nombre" value={nuevo.nombre} onChange={cambiarNuevo} placeholder="Aceite de oliva 500 ml" required /></label>
            <div className="rejilla">
              <label className="field">Precio de venta<input name="precio" type="number" min="0" value={nuevo.precio} onChange={cambiarNuevo} required /></label>
              <label className="field">Stock inicial<input name="stock" type="number" min="0" value={nuevo.stock} onChange={cambiarNuevo} required /></label>
              <label className="field">Stock mínimo<input name="stockMinimo" type="number" min="0" value={nuevo.stockMinimo} onChange={cambiarNuevo} /></label>
            </div>
            <Mensaje>{nuevo.error}</Mensaje>
            <button className="btn pri big">Crear producto</button>
          </form>
        </Modal>
      )}

      {kardex && (
        <Modal titulo={`Movimientos · ${kardex.producto.nombre}`} onCerrar={() => setKardex(null)} ancho={620}>
          <Mensaje>{kardex.error}</Mensaje>
          {!kardex.movimientos ? (
            <Cargando />
          ) : (
            <div className="tabla-scroll">
              <table>
                <thead>
                  <tr><th>Fecha</th><th>Tipo</th><th className="num">Cant.</th><th>Motivo</th><th>Usuario</th></tr>
                </thead>
                <tbody>
                  {kardex.movimientos.map((m) => (
                    <tr key={m.id}>
                      <td>{fecha(m.fecha)}</td>
                      <td><span className={`chip ${m.tipo === 'ENTRADA' ? 'ok' : ''}`}>{m.tipo === 'ENTRADA' ? 'Entrada' : 'Salida'}</span></td>
                      <td className="num">{m.tipo === 'ENTRADA' ? '+' : '−'}{m.cantidad}</td>
                      <td>{m.motivo}</td>
                      <td>{m.usuario}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {kardex.movimientos.length === 0 && <p className="vacio">Este producto todavía no tiene movimientos.</p>}
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
