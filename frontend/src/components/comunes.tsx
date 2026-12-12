import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import Icono from './Icono.tsx';
import type { EstadoPedido, Producto } from '../types/modelos.ts';

/** Fecha como llega de la API (texto ISO) o como objeto Date. */
type FechaEntrada = string | Date;

export const pesos = (valor: number) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);

/** Cifras grandes abreviadas como en los indicadores: $18,4 M */
export const pesosCorto = (valor: number) =>
  valor >= 1_000_000
    ? `$${(valor / 1_000_000).toLocaleString('es-CO', { maximumFractionDigits: 1 })} M`
    : pesos(valor);

export const fecha = (iso: FechaEntrada) =>
  new Date(iso).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });

/** 13/11 10:12, el formato corto de las tablas */
export const fechaCorta = (iso: FechaEntrada) => {
  const d = new Date(iso);
  return `${d.toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit' })} ${d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: false })}`;
};

export const hora = (iso: FechaEntrada) => new Date(iso).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: false });

/** Día AAAA-MM-DD en la hora local del navegador */
export const diaDe = (fechaIso: FechaEntrada = new Date()) => {
  const d = new Date(fechaIso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const sumarDias = (dia: string, n: number) => {
  const d = new Date(`${dia}T12:00:00`);
  d.setDate(d.getDate() + n);
  return diaDe(d);
};

/** "Hoy 10:15", "Ayer" o "11 nov" para el último movimiento */
export function cuando(iso?: string | null) {
  if (!iso) return '—';
  const dia = diaDe(iso);
  const hoy = diaDe();
  if (dia === hoy) return `Hoy ${hora(iso)}`;
  if (dia === sumarDias(hoy, -1)) return 'Ayer';
  return new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
}

/** Nombre corto para las tablas: "Carlos Méndez" → "Carlos M." */
export const nombreCorto = (nombre: string) => {
  const [n, a] = nombre.split(' ');
  return a ? `${n} ${a[0]}.` : n;
};

export const iniciales = (nombre: string) =>
  nombre
    .split(' ')
    .slice(0, 2)
    .map((p) => p[0])
    .join('')
    .toUpperCase();

/**
 * Estados de la API traducidos a lo que ve el usuario, con el color de la guía de estilo:
 * naranja para lo que requiere atención, azul para lo que está en curso y verde para lo terminado.
 */
export const ESTADOS: Record<EstadoPedido, { texto: string; clase: string }> = {
  PENDIENTE: { texto: 'Pendiente', clase: 'warn' },
  ALISTADO: { texto: 'En alistamiento', clase: '' },
  DESPACHADO: { texto: 'En ruta', clase: 'info' },
  ENTREGADO: { texto: 'Entregado', clase: 'ok' },
  CANCELADO: { texto: 'Cancelado', clase: 'off' },
};

export function EstadoChip({ estado }: { estado: EstadoPedido }) {
  const e = ESTADOS[estado];
  return <span className={`chip ${e.clase}`}>{e.texto}</span>;
}

export function Mensaje({ tipo = 'error', children }: { tipo?: 'error' | 'ok' | 'info'; children?: ReactNode }) {
  if (!children) return null;
  return (
    <p className={`mensaje ${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  );
}

export function Cargando({ texto = 'Cargando…' }: { texto?: string }) {
  return (
    <div className="cargando" role="status">
      <span className="spinner" /> {texto}
    </div>
  );
}

/** Tarjeta de indicador: etiqueta pequeña, número grande y una nota de contexto. */
interface PropsKpi {
  etiqueta: ReactNode;
  valor: ReactNode;
  nota?: ReactNode;
  alerta?: boolean;
  destacar?: boolean;
  /** Si se da, la tarjeta es un enlace a esa ruta. */
  a?: string;
}

export function Kpi({ etiqueta, valor, nota, alerta = false, destacar = false, a }: PropsKpi) {
  const contenido = (
    <>
      <small>{etiqueta}</small>
      <div className={`n ${destacar ? 'warn' : ''}`}>{valor}</div>
      {nota && <div className={`d ${alerta ? 'bad' : ''}`}>{nota}</div>}
    </>
  );
  return a ? (
    <Link to={a} className="card kpi enlace">
      {contenido}
    </Link>
  ) : (
    <div className="card kpi">{contenido}</div>
  );
}

/** Barra superior de cada pantalla: flecha de regreso opcional, título y acciones a la derecha. */
interface PropsBarra {
  titulo: ReactNode;
  volver?: string;
  children?: ReactNode;
  extra?: ReactNode;
}

export function Barra({ titulo, volver, children, extra }: PropsBarra) {
  return (
    <header className="top">
      {volver && (
        <Link className="back" to={volver} aria-label="Volver">
          <Icono nombre="volver" />
        </Link>
      )}
      <h1>{titulo}</h1>
      {extra}
      <div className="acciones">{children}</div>
    </header>
  );
}

/** Imagen del producto: como no hay fotos, un recuadro con las iniciales de la categoría. */
export function MiniaturaProducto({ producto }: { producto: Pick<Producto, 'categoria'> }) {
  return (
    <div className={`mini cat-${producto.categoria.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()}`} aria-hidden="true">
      {producto.categoria.slice(0, 2).toUpperCase()}
    </div>
  );
}

/** Selector − cantidad + con botones grandes para el pulgar. */
interface PropsCantidad {
  valor: number;
  onMas: () => void;
  onMenos: () => void;
  max: number;
}

export function Cantidad({ valor, onMas, onMenos, max }: PropsCantidad) {
  return (
    <div className="qty">
      <button type="button" onClick={onMenos} disabled={valor === 0} aria-label="Quitar uno">
        −
      </button>
      <b aria-live="polite">{valor}</b>
      <button type="button" onClick={onMas} disabled={valor >= max} aria-label="Agregar uno">
        +
      </button>
    </div>
  );
}

/** Descarga filas como CSV (Excel lo abre directamente). */
export function exportarCsv(nombre: string, filas: Record<string, unknown>[]) {
  if (!filas.length) return;
  const columnas = Object.keys(filas[0]);
  const celda = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const texto = [columnas.map(celda).join(';'), ...filas.map((f) => columnas.map((c) => celda(f[c])).join(';'))].join('\r\n');
  // El BOM al inicio hace que Excel reconozca las tildes
  const url = URL.createObjectURL(new Blob(['﻿' + texto], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `${nombre}.csv` });
  a.click();
  URL.revokeObjectURL(url);
}
