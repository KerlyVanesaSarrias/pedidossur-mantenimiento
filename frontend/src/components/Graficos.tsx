import { useState, type ReactNode } from 'react';
import { pesos, pesosCorto } from './comunes.tsx';
import type { VentasDia } from '../types/modelos.ts';

// Gráficos hechos con SVG, sin librerías: así se ven igual que el resto del diseño.
// Tonos del azul de acción para las series (la guía limita el color a azul, naranja y verde).
export const TONOS = ['#2f6fde', '#6d9ae9', '#1d4fa8', '#a9c3f3', '#94a3b8', '#cbd5e1'];

const diaCorto = (dia: string) => {
  const d = new Date(`${dia}T12:00:00`);
  return d.toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric' }).replace('.', '');
};

/** Barras verticales: ventas de la semana en el inicio. */
interface PropsSerie {
  datos: VentasDia[];
  alto?: number;
}

export function Barras({ datos, alto = 170 }: PropsSerie) {
  const [activo, setActivo] = useState<number | null>(null);
  const max = Math.max(...datos.map((d) => d.ventas), 1);
  const ancho = 100 / datos.length;
  return (
    <div className="grafico" style={{ height: alto }}>
      <svg viewBox={`0 0 100 ${alto}`} preserveAspectRatio="none" role="img" aria-label="Ventas por día">
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1="0" x2="100" y1={(alto - 24) * f} y2={(alto - 24) * f} className="guia" />
        ))}
        {datos.map((d, i) => {
          const h = ((alto - 30) * d.ventas) / max;
          return (
            <rect
              key={d.dia}
              x={i * ancho + ancho * 0.22}
              y={alto - 24 - h}
              width={ancho * 0.56}
              height={Math.max(h, 1)}
              rx="1.2"
              className={`barra ${i === datos.length - 1 ? 'hoy' : ''} ${activo === i ? 'activa' : ''}`}
              onMouseEnter={() => setActivo(i)}
              onMouseLeave={() => setActivo(null)}
            />
          );
        })}
      </svg>
      <div className="ejes">
        {datos.map((d, i) => (
          <span key={d.dia} className={activo === i ? 'activo' : ''}>
            {i === datos.length - 1 ? 'Hoy' : diaCorto(d.dia)}
          </span>
        ))}
      </div>
      {activo !== null && (
        <div className="tooltip" style={{ left: `${(activo + 0.5) * ancho}%` }}>
          <b>{pesos(datos[activo].ventas)}</b>
          <span>{datos[activo].pedidos} pedidos</span>
        </div>
      )}
    </div>
  );
}

/** Línea con área: ventas por día en los reportes. */
export function Linea({ datos, alto = 240 }: PropsSerie) {
  const [activo, setActivo] = useState<number | null>(null);
  const max = Math.max(...datos.map((d) => d.ventas), 1);
  const W = 600;
  const H = alto - 26;
  const x = (i: number) => (datos.length === 1 ? W / 2 : (i * W) / (datos.length - 1));
  const y = (v: number) => H - 8 - ((H - 20) * v) / max;
  const puntos = datos.map((d, i) => `${x(i)},${y(d.ventas)}`).join(' ');
  const cadaCuanto = Math.ceil(datos.length / 7);
  return (
    <div className="grafico" style={{ height: alto }}>
      <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" role="img" aria-label="Ventas por día del periodo">
        {[0.25, 0.5, 0.75].map((f) => (
          <line key={f} x1="0" x2={W} y1={H * f} y2={H * f} className="guia" />
        ))}
        <polygon points={`0,${H} ${puntos} ${W},${H}`} className="area" />
        <polyline points={puntos} className="linea" vectorEffect="non-scaling-stroke" />
        {datos.map((d, i) => (
          <rect key={d.dia} x={x(i) - W / datos.length / 2} y="0" width={W / datos.length} height={H} fill="transparent" onMouseEnter={() => setActivo(i)} onMouseLeave={() => setActivo(null)} />
        ))}
        {activo !== null && <line x1={x(activo)} x2={x(activo)} y1="0" y2={H} className="cursor" vectorEffect="non-scaling-stroke" />}
      </svg>
      <div className="ejes">
        {datos.map((d, i) => (
          <span key={d.dia} style={{ visibility: i % cadaCuanto === 0 || i === datos.length - 1 ? 'visible' : 'hidden' }}>
            {diaCorto(d.dia)}
          </span>
        ))}
      </div>
      {activo !== null && (
        <div className="tooltip" style={{ left: `${(x(activo) / W) * 100}%` }}>
          <b>{pesos(datos[activo].ventas)}</b>
          <span>
            {diaCorto(datos[activo].dia)} · {datos[activo].pedidos} pedidos
          </span>
        </div>
      )}
    </div>
  );
}

/** Dona con leyenda: participación de cada zona en las ventas. */
/** Cada porción trae sus ventas; "etiqueta" dice qué propiedad se muestra en la leyenda (por defecto, la zona). */
export function Dona<P extends { ventas: number }>({ datos, etiqueta = 'zona' as keyof P & string }: { datos: P[]; etiqueta?: keyof P & string }) {
  const total = datos.reduce((s, d) => s + d.ventas, 0) || 1;
  const R = 52;
  const C = 2 * Math.PI * R;
  let acumulado = 0;
  return (
    <div className="dona">
      <svg viewBox="0 0 140 140" role="img" aria-label={`Ventas por ${etiqueta}`}>
        <circle cx="70" cy="70" r={R} fill="none" stroke="var(--soft)" strokeWidth="22" />
        {datos.map((d, i) => {
          const largo = (d.ventas / total) * C;
          const arco = (
            <circle
              key={String(d[etiqueta])}
              cx="70"
              cy="70"
              r={R}
              fill="none"
              stroke={TONOS[i % TONOS.length]}
              strokeWidth="22"
              strokeDasharray={`${largo} ${C - largo}`}
              strokeDashoffset={-acumulado}
              transform="rotate(-90 70 70)"
            />
          );
          acumulado += largo;
          return arco;
        })}
        <text x="70" y="66" textAnchor="middle" className="dona-total">
          {pesosCorto(total)}
        </text>
        <text x="70" y="83" textAnchor="middle" className="dona-sub">
          en ventas
        </text>
      </svg>
      <ul className="leyenda">
        {datos.map((d, i) => (
          <li key={String(d[etiqueta])}>
            <i style={{ background: TONOS[i % TONOS.length] }} />
            <span>{String(d[etiqueta])}</span>
            <b>{Math.round((100 * d.ventas) / total)} %</b>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Barras horizontales para rankings (productos, clientes, vendedores). */
interface PropsRanking<F> {
  filas: F[];
  valor?: (fila: F) => number;
  formato?: (n: number) => string;
  etiqueta?: (fila: F) => ReactNode;
  detalle?: (fila: F) => ReactNode;
}

/** Genérico: sirve para filas de productos, clientes o vendedores sin perder el tipo de cada una. */
export function Ranking<F extends { ventas?: number; nombre?: string }>({
  filas,
  valor = (f) => f.ventas ?? 0,
  formato = pesos,
  etiqueta = (f) => f.nombre,
  detalle,
}: PropsRanking<F>) {
  const max = Math.max(...filas.map(valor), 1);
  return (
    <ul className="ranking">
      {filas.map((f, i) => (
        <li key={i}>
          <div className="r-txt">
            <span>{etiqueta(f)}</span>
            <b>{formato(valor(f))}</b>
          </div>
          <div className="bar ancho">
            <i style={{ width: `${(100 * valor(f)) / max}%`, background: 'var(--accent)' }} />
          </div>
          {detalle && <small>{detalle(f)}</small>}
        </li>
      ))}
    </ul>
  );
}
