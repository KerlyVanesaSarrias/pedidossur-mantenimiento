import { useState } from 'react';
import { productosApi } from '../../api/servicios.js';
import Icono from '../../components/Icono.jsx';
import { Cargando, Mensaje, MiniaturaProducto, pesos } from '../../components/comunes.jsx';
import { useApi } from '../../hooks/useApi.js';

/** Consulta rápida de precios y existencias mientras el vendedor está en la tienda. */
export default function Catalogo() {
  const { datos: productos, cargando, error } = useApi(() => productosApi.listar(), []);
  const [buscar, setBuscar] = useState('');
  const [categoria, setCategoria] = useState('');

  const activos = productos?.filter((p) => p.activo) ?? [];
  const categorias = [...new Set(activos.map((p) => p.categoria))].sort();
  const visibles = activos.filter((p) => (!categoria || p.categoria === categoria) && (!buscar || p.nombre.toLowerCase().includes(buscar.toLowerCase())));

  return (
    <>
      <header className="mtop"><h2>Catálogo</h2></header>
      <div className="mbody">
        <div className="search" style={{ width: '100%', height: 40, background: 'var(--paper)' }}>
          <Icono nombre="buscar" tamano={16} />
          <input value={buscar} onChange={(e) => setBuscar(e.target.value)} placeholder="Buscar producto" aria-label="Buscar producto" />
        </div>
        <div className="chips">
          <button className={`chip ${categoria === '' ? 'on' : ''}`} onClick={() => setCategoria('')}>Todo</button>
          {categorias.map((c) => (
            <button key={c} className={`chip ${categoria === c ? 'on' : ''}`} onClick={() => setCategoria(c)}>{c}</button>
          ))}
        </div>
        <Mensaje>{error}</Mensaje>
        {cargando && <Cargando />}
        <div className="card" style={{ padding: '4px 12px' }}>
          {visibles.map((p) => (
            <div className="prod" key={p.id}>
              <MiniaturaProducto producto={p} />
              <div className="t">
                {p.nombre}
                <small>{p.codigo} · {p.categoria}</small>
              </div>
              <div style={{ textAlign: 'right' }}>
                <b>{pesos(p.precio)}</b>
                <small className={`note ${p.stock <= p.stockMinimo ? 'warn' : ''}`} style={{ display: 'block', color: p.stock <= p.stockMinimo ? 'var(--warn)' : undefined }}>
                  {p.stock === 0 ? 'Agotado' : `${p.stock} disponibles`}
                </small>
              </div>
            </div>
          ))}
        </div>
      </div>
    </>
  );
}
