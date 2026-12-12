import { useReducer } from 'react';
import type { Producto } from '../types/modelos.ts';

/** Lo mínimo que el carrito necesita saber de un producto. */
export type ProductoCarrito = Pick<Producto, 'id' | 'nombre' | 'precio' | 'stock'> & Partial<Producto>;

export interface LineaCarrito {
  producto: ProductoCarrito;
  cantidad: number;
}

export type EstadoCarrito = Record<number, LineaCarrito>;

/** Cada acción lleva solo los datos que necesita: TypeScript no deja enviar "cantidad" sin número. */
export type AccionCarrito =
  | { tipo: 'sumar'; producto: ProductoCarrito }
  | { tipo: 'restar'; producto: ProductoCarrito }
  | { tipo: 'cantidad'; producto: ProductoCarrito; cantidad: number }
  | { tipo: 'vaciar' };

/**
 * useReducer: el carrito del pedido tiene varias acciones (sumar, restar, fijar cantidad,
 * vaciar). Con un reducer toda esa lógica queda en un solo lugar y la usan tanto
 * el formulario de escritorio como la toma de pedido en el celular.
 * El estado es un objeto { [productoId]: { producto, cantidad } }.
 */
export function carritoReducer(estado: EstadoCarrito, accion: AccionCarrito): EstadoCarrito {
  switch (accion.tipo) {
    case 'sumar': {
      const actual = estado[accion.producto.id]?.cantidad ?? 0;
      if (actual >= accion.producto.stock) return estado; // no se puede pedir más de lo que hay
      return { ...estado, [accion.producto.id]: { producto: accion.producto, cantidad: actual + 1 } };
    }
    case 'restar': {
      const actual = estado[accion.producto.id]?.cantidad ?? 0;
      if (actual <= 1) {
        const { [accion.producto.id]: _quitado, ...resto } = estado;
        return resto;
      }
      return { ...estado, [accion.producto.id]: { producto: accion.producto, cantidad: actual - 1 } };
    }
    case 'cantidad': {
      const cantidad = Math.min(Math.max(0, Math.floor(accion.cantidad) || 0), accion.producto.stock);
      if (cantidad === 0) {
        const { [accion.producto.id]: _quitado, ...resto } = estado;
        return resto;
      }
      return { ...estado, [accion.producto.id]: { producto: accion.producto, cantidad } };
    }
    case 'vaciar':
      return {};
    default: {
      // Si alguien agrega un tipo de acción y olvida manejarlo aquí, TypeScript marca error en esta línea
      const desconocida: never = accion;
      throw new Error(`Acción desconocida: ${JSON.stringify(desconocida)}`);
    }
  }
}

/** Hook propio: envuelve el reducer y calcula las líneas, unidades y total del carrito. */
export function useCarrito() {
  const [estado, dispatch] = useReducer(carritoReducer, {} as EstadoCarrito);
  const lineas = Object.values(estado);
  return {
    lineas,
    cantidadDe: (id: number) => estado[id]?.cantidad ?? 0,
    unidades: lineas.reduce((s, l) => s + l.cantidad, 0),
    total: lineas.reduce((s, l) => s + l.producto.precio * l.cantidad, 0),
    sumar: (producto: ProductoCarrito) => dispatch({ tipo: 'sumar', producto }),
    restar: (producto: ProductoCarrito) => dispatch({ tipo: 'restar', producto }),
    fijar: (producto: ProductoCarrito, cantidad: number) => dispatch({ tipo: 'cantidad', producto, cantidad }),
    vaciar: () => dispatch({ tipo: 'vaciar' }),
  };
}
