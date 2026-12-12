import { Link, useParams } from 'react-router-dom';
import { pedidosApi } from '../../api/servicios.ts';
import Icono from '../../components/Icono.tsx';
import { Cargando, Mensaje, pesos } from '../../components/comunes.tsx';
import { useApi } from '../../hooks/useApi.ts';

export default function PedidoEnviado() {
  const id = Number(useParams().id);
  const { datos: pedido, cargando, error } = useApi(() => pedidosApi.obtener(id), [id]);

  return (
    <>
      <header className="mtop"><h2>Pedido enviado</h2></header>
      <div className="done">
        <Mensaje>{error}</Mensaje>
        {cargando && <Cargando />}
        {pedido && (
          <>
            {/* El chulo verde que todos reconocen como "listo" */}
            <div className="check-ok"><Icono nombre="check" tamano={44} /></div>
            <h2>Pedido #{pedido.id} enviado</h2>
            <p className="note" style={{ fontSize: 14, lineHeight: 1.5 }}>
              {pedido.cliente.nombre} · {pedido.detalles.length} productos · {pesos(pedido.total)}
              <br />
              Entrega programada para mañana. El inventario ya quedó reservado.
            </p>
            <Link className="btn pri big" to="/movil">Volver a la ruta</Link>
            {/* El mismo detalle que ve la oficina: celular y oficina miran el mismo pedido */}
            <Link className="btn big" to={`/pedidos/${pedido.id}`}>Ver detalle del pedido</Link>
          </>
        )}
      </div>
    </>
  );
}
