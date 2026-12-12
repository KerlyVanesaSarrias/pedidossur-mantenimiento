import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { mensajeDeError } from '../../api/http.ts';
import { clientesApi, pedidosApi, productosApi } from '../../api/servicios.ts';
import Icono from '../../components/Icono.tsx';
import { Cantidad, Cargando, Mensaje, MiniaturaProducto, diaDe, pesos, sumarDias } from '../../components/comunes.tsx';
import { useApi } from '../../hooks/useApi.ts';
import { useCarrito } from '../../hooks/useCarrito.ts';

export default function TomarPedido() {
  const { clienteId } = useParams();
  const navegar = useNavigate();
  const { datos: clientes } = useApi(clientesApi.listar);
  const { datos: productos, cargando } = useApi(() => productosApi.listar(), []);
  // El mismo carrito (useReducer) que usa el formulario de escritorio
  const carrito = useCarrito();
  const [buscar, setBuscar] = useState('');
  const [categoria, setCategoria] = useState('');
  const [error, setError] = useState('');
  const [enviando, setEnviando] = useState(false);

  // La pestaña "Pedido" de la barra inferior vuelve al último cliente atendido
  useEffect(() => {
    if (clienteId) sessionStorage.setItem('ps_ultimo_cliente', clienteId);
  }, [clienteId]);

  if (!clienteId) {
    return (
      <>
        <header className="mtop"><h2>Pedido</h2></header>
        <div className="done">
          <Icono nombre="ruta" tamano={40} />
          <p className="note" style={{ fontSize: 14 }}>Elige un cliente de tu ruta para tomarle el pedido.</p>
          <Link className="btn pri big" to="/movil">Ir a la ruta del día</Link>
        </div>
      </>
    );
  }

  const cliente = clientes?.find((c) => c.id === Number(clienteId));
  const activos = productos?.filter((p) => p.activo) ?? [];
  const categorias = [...new Set(activos.map((p) => p.categoria))].sort();
  const visibles = activos
    .filter((p) => (!categoria || p.categoria === categoria) && (!buscar || p.nombre.toLowerCase().includes(buscar.toLowerCase())))
    // Los agotados van al final
    .sort((a, b) => Number(a.stock === 0) - Number(b.stock === 0));

  async function enviar() {
    setEnviando(true);
    setError('');
    try {
      const pedido = await pedidosApi.crear({
        clienteId: Number(clienteId),
        fechaEntrega: sumarDias(diaDe(), 1),
        items: carrito.lineas.map((l) => ({ productoId: l.producto.id, cantidad: l.cantidad })),
      });
      carrito.vaciar();
      sessionStorage.removeItem('ps_ultimo_cliente');
      navegar(`/movil/enviado/${pedido.id}`, { replace: true });
    } catch (err) {
      setError(mensajeDeError(err));
      setEnviando(false);
    }
  }

  return (
    <>
      <header className="mtop">
        <Link className="back" to="/movil" aria-label="Volver a la ruta">
          <Icono nombre="volver" />
        </Link>
        <h2>{cliente?.nombre ?? 'Cliente'}</h2>
      </header>
      <div className="mbody">
        <div className="search" style={{ width: '100%', height: 40, background: 'var(--paper)' }}>
          <Icono nombre="buscar" tamano={16} />
          <input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar producto" aria-label="Buscar producto" />
        </div>
        {/* Categorías como etiquetas que se deslizan */}
        <div className="chips">
          <button className={`chip ${categoria === '' ? 'on' : ''}`} onClick={() => setCategoria('')}>Todo</button>
          {categorias.map((c) => (
            <button key={c} className={`chip ${categoria === c ? 'on' : ''}`} onClick={() => setCategoria(c)}>{c}</button>
          ))}
        </div>
        {cargando && <Cargando />}
        <div className="card" style={{ padding: '4px 12px' }}>
          {visibles.map((p) => {
            const poco = p.stock > 0 && p.stock <= p.stockMinimo;
            return (
              <div className="prod" key={p.id}>
                <MiniaturaProducto producto={p} />
                <div className="t">
                  {p.nombre}
                  <small className={poco || p.stock === 0 ? 'warn' : ''}>
                    {p.stock === 0 ? 'Agotado' : `${pesos(p.precio)} · ${poco ? `quedan ${p.stock}` : `${p.stock} disp.`}`}
                  </small>
                </div>
                {/* Los agotados no tienen selector: no se pueden pedir */}
                {p.stock === 0 ? (
                  <span className="chip warn">Sin stock</span>
                ) : (
                  <Cantidad valor={carrito.cantidadDe(p.id)} max={p.stock} onMas={() => carrito.sumar(p)} onMenos={() => carrito.restar(p)} />
                )}
              </div>
            );
          })}
          {!cargando && visibles.length === 0 && <p className="vacio">No hay productos con ese filtro.</p>}
        </div>
        <Mensaje>{error}</Mensaje>
      </div>
      {/* Barra fija del carrito, como en las apps de domicilios */}
      <div className="cartbar">
        <div className="t">
          {carrito.lineas.length} producto{carrito.lineas.length === 1 ? '' : 's'} · {carrito.unidades} und
          <b>{pesos(carrito.total)}</b>
        </div>
        <button className="btn pri" disabled={!carrito.lineas.length || enviando} onClick={enviar}>
          {enviando ? 'Enviando…' : 'Enviar pedido'}
        </button>
      </div>
    </>
  );
}
