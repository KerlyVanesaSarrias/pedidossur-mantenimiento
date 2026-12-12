import type { ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { reportesApi } from '../api/servicios.ts';
import { Dona, Linea, Ranking } from '../components/Graficos.tsx';
import Icono from '../components/Icono.tsx';
import { Barra, Cargando, Kpi, Mensaje, diaDe, exportarCsv, pesos, pesosCorto, sumarDias } from '../components/comunes.tsx';
import { useApi } from '../hooks/useApi.ts';

type Pestana = 'ventas' | 'productos' | 'clientes' | 'vendedores';

const PESTANAS: { id: Pestana; texto: string }[] = [
  { id: 'ventas', texto: 'Ventas' },
  { id: 'productos', texto: 'Productos' },
  { id: 'clientes', texto: 'Clientes' },
  { id: 'vendedores', texto: 'Vendedores' },
];

export default function Reportes() {
  // Periodo y pestaña en la URL: el gerente puede guardar el enlace de un reporte
  const [params, setParams] = useSearchParams();
  const hasta = params.get('hasta') ?? diaDe();
  const desde = params.get('desde') ?? sumarDias(hasta, -13);
  // Con ?ver=xyz en la URL, antes el botón Exportar fallaba (no había filas para esa pestaña); ahora se vuelve a Ventas
  const pestana: Pestana = PESTANAS.find((t) => t.id === params.get('ver'))?.id ?? 'ventas';
  const { datos, cargando, error } = useApi(() => reportesApi.periodo(desde, hasta), [desde, hasta]);

  const cambiar = (cambios: { desde?: string; hasta?: string; ver?: Pestana }) => setParams({ desde, hasta, ver: pestana, ...cambios });

  function exportar() {
    if (!datos) return;
    const filas: Record<Pestana, Record<string, string | number>[]> = {
      ventas: datos.porDia.map((d) => ({ Dia: d.dia, Pedidos: d.pedidos, Ventas: d.ventas })),
      productos: datos.productos.map((p) => ({ Codigo: p.codigo, Producto: p.nombre, Unidades: p.unidades, Ventas: p.ventas })),
      clientes: datos.clientes.map((c) => ({ Cliente: c.nombre, Zona: c.zona, Pedidos: c.pedidos, Ventas: c.ventas })),
      vendedores: datos.vendedores.map((v) => ({ Vendedor: v.nombre, Pedidos: v.pedidos, Ventas: v.ventas })),
    };
    exportarCsv(`reporte-${pestana}-${desde}-a-${hasta}`, filas[pestana]);
  }

  return (
    <>
      <Barra titulo="Reportes">
        <div className="filters">
          <label className="field" style={{ flexDirection: 'row', alignItems: 'center' }}>
            Desde
            <input type="date" value={desde} max={hasta} onChange={(e) => e.target.value && cambiar({ desde: e.target.value })} style={{ width: 150 }} />
          </label>
          <label className="field" style={{ flexDirection: 'row', alignItems: 'center' }}>
            Hasta
            <input type="date" value={hasta} min={desde} max={diaDe()} onChange={(e) => e.target.value && cambiar({ hasta: e.target.value })} style={{ width: 150 }} />
          </label>
        </div>
        <button className="btn" onClick={exportar} disabled={!datos}>
          <Icono nombre="descargar" tamano={16} /> Exportar a Excel
        </button>
      </Barra>
      <div className="content">
        <div className="tabs" role="tablist">
          {PESTANAS.map((t) => (
            <button key={t.id} role="tab" aria-selected={pestana === t.id} className={pestana === t.id ? 'on' : ''} onClick={() => cambiar({ ver: t.id })}>
              {t.texto}
            </button>
          ))}
        </div>
        <Mensaje>{error}</Mensaje>
        {cargando && <Cargando texto="Calculando el reporte…" />}
        {datos && !cargando && (
          <>
            {/* La misma lógica del inicio: indicadores arriba y gráficos abajo */}
            <div className="kpis">
              <Kpi etiqueta="Ventas del periodo" valor={pesosCorto(datos.indicadores.ventas)} />
              <Kpi etiqueta="Pedidos" valor={datos.indicadores.pedidos} />
              <Kpi etiqueta="Ticket promedio" valor={pesos(datos.indicadores.ticketPromedio)} />
              <Kpi
                etiqueta="Pedidos cancelados"
                valor={`${datos.indicadores.cancelados.toLocaleString('es-CO')} %`}
                destacar={datos.indicadores.cancelados > 5}
                nota={datos.indicadores.cancelados > 5 ? 'Por encima de la meta del 5 %' : 'Dentro de la meta del 5 %'}
                alerta={datos.indicadores.cancelados > 5}
              />
            </div>

            {pestana === 'ventas' && (
              <div className="row arriba">
                <section className="card f2">
                  <h3>Ventas por día</h3>
                  <Linea datos={datos.porDia} />
                </section>
                <section className="card f1">
                  <h3>Ventas por zona</h3>
                  {datos.porZona.length ? <Dona datos={datos.porZona} /> : <p className="note">Sin ventas en el periodo.</p>}
                </section>
              </div>
            )}

            {pestana === 'productos' && (
              <div className="row arriba">
                <section className="card f1">
                  <h3>Los 8 más vendidos</h3>
                  <Ranking filas={datos.productos.slice(0, 8)} detalle={(p) => `${p.unidades} unidades`} />
                </section>
                <TablaReporte
                  columnas={['Código', 'Producto', 'Unidades', 'Ventas']}
                  filas={datos.productos.map((p) => [p.codigo, p.nombre, p.unidades, pesos(p.ventas)])}
                />
              </div>
            )}

            {pestana === 'clientes' && (
              <div className="row arriba">
                <section className="card f1">
                  <h3>Clientes que más compran</h3>
                  <Ranking filas={datos.clientes.slice(0, 8)} detalle={(c) => `${c.pedidos} pedidos · zona ${c.zona}`} />
                </section>
                <TablaReporte
                  columnas={['Cliente', 'Zona', 'Pedidos', 'Ventas']}
                  filas={datos.clientes.map((c) => [c.nombre, c.zona, c.pedidos, pesos(c.ventas)])}
                />
              </div>
            )}

            {pestana === 'vendedores' && (
              <div className="row arriba">
                <section className="card f1">
                  <h3>Ventas por vendedor</h3>
                  <Ranking filas={datos.vendedores} detalle={(v) => `${v.pedidos} pedidos · ticket ${pesos(Math.round(v.ventas / v.pedidos))}`} />
                </section>
                <section className="card f1">
                  <h3>Participación</h3>
                  <Dona datos={datos.vendedores.map((v) => ({ vendedor: v.nombre, ventas: v.ventas }))} etiqueta="vendedor" />
                </section>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}

function TablaReporte({ columnas, filas }: { columnas: string[]; filas: ReactNode[][] }) {
  return (
    <section className="card flush f2">
      <div className="tabla-scroll">
        <table>
          <thead>
            <tr>{columnas.map((c, i) => <th key={c} className={i >= columnas.length - 2 ? 'num' : ''}>{c}</th>)}</tr>
          </thead>
          <tbody>
            {filas.map((f, i) => (
              <tr key={i}>{f.map((v, j) => <td key={j} className={j >= f.length - 2 ? 'num' : ''}>{v}</td>)}</tr>
            ))}
          </tbody>
        </table>
        {filas.length === 0 && <p className="vacio">Sin datos en el periodo.</p>}
      </div>
    </section>
  );
}
