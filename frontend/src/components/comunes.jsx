import { Link } from 'react-router-dom';
import Icono from './Icono.jsx';

export const pesos = (valor) =>
  new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(valor);

/** Cifras grandes abreviadas como en los indicadores: $18,4 M */
export const pesosCorto = (valor) =>
  valor >= 1_000_000
    ? `$${(valor / 1_000_000).toLocaleString('es-CO', { maximumFractionDigits: 1 })} M`
    : pesos(valor);

export const fecha = (iso) =>
  new Date(iso).toLocaleString('es-CO', { dateStyle: 'medium', timeStyle: 'short' });

/** 13/11 10:12, el formato corto de las tablas */
export const fechaCorta = (iso) => {
  const d = new Date(iso);
  return `${d.toLocaleDateString('es-CO', { day: '2-digit', month: '2-digit' })} ${d.toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: false })}`;
};

export const hora = (iso) => new Date(iso).toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit', hour12: false });

/** Día AAAA-MM-DD en la hora local del navegador */
export const diaDe = (fechaIso = new Date()) => {
  const d = new Date(fechaIso);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const sumarDias = (dia, n) => {
  const d = new Date(`${dia}T12:00:00`);
  d.setDate(d.getDate() + n);
  return diaDe(d);
};

/** "Hoy 10:15", "Ayer" o "11 nov" para el último movimiento */
export function cuando(iso) {
  if (!iso) return '—';
  const dia = diaDe(iso);
  const hoy = diaDe();
  if (dia === hoy) return `Hoy ${hora(iso)}`;
  if (dia === sumarDias(hoy, -1)) return 'Ayer';
  return new Date(iso).toLocaleDateString('es-CO', { day: 'numeric', month: 'short' });
}

/** Nombre corto para las tablas: "Carlos Méndez" → "Carlos M." */
export const nombreCorto = (nombre) => {
  const [n, a] = nombre.split(' ');
  return a ? `${n} ${a[0]}.` : n;
};

export const iniciales = (nombre) =>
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
export const ESTADOS = {
  PENDIENTE: { texto: 'Pendiente', clase: 'warn' },
  ALISTADO: { texto: 'En alistamiento', clase: '' },
  DESPACHADO: { texto: 'En ruta', clase: 'info' },
  ENTREGADO: { texto: 'Entregado', clase: 'ok' },
  CANCELADO: { texto: 'Cancelado', clase: 'off' },
};

export function EstadoChip({ estado }) {
  const e = ESTADOS[estado];
  return <span className={`chip ${e.clase}`}>{e.texto}</span>;
}

export function Mensaje({ tipo = 'error', children }) {
  if (!children) return null;
  return (
    <p className={`mensaje ${tipo}`} role={tipo === 'error' ? 'alert' : 'status'}>
      {children}
    </p>
  );
}

export function Cargando({ texto = 'Cargando…' }) {
  return (
    <div className="cargando" role="status">
      <span className="spinner" /> {texto}
    </div>
  );
}

/** Tarjeta de indicador: etiqueta pequeña, número grande y una nota de contexto. */
export function Kpi({ etiqueta, valor, nota, alerta = false, destacar = false, a }) {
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
export function Barra({ titulo, volver, children, extra }) {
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
export function MiniaturaProducto({ producto }) {
  return (
    <div className={`mini cat-${producto.categoria.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()}`} aria-hidden="true">
      {producto.categoria.slice(0, 2).toUpperCase()}
    </div>
  );
}

/** Selector − cantidad + con botones grandes para el pulgar. */
export function Cantidad({ valor, onMas, onMenos, max }) {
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
export function exportarCsv(nombre, filas) {
  if (!filas.length) return;
  const columnas = Object.keys(filas[0]);
  const celda = (v) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const texto = [columnas.map(celda).join(';'), ...filas.map((f) => columnas.map((c) => celda(f[c])).join(';'))].join('\r\n');
  // El BOM al inicio hace que Excel reconozca las tildes
  const url = URL.createObjectURL(new Blob(['﻿' + texto], { type: 'text/csv;charset=utf-8' }));
  const a = Object.assign(document.createElement('a'), { href: url, download: `${nombre}.csv` });
  a.click();
  URL.revokeObjectURL(url);
}
