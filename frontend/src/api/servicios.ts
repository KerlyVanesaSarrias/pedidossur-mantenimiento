import http from './http.ts';
import type {
  Cliente,
  DatosCliente,
  DatosProducto,
  EstadoPedido,
  Existencias,
  Movimiento,
  NuevoMovimiento,
  NuevoPedido,
  Pedido,
  Producto,
  ReportePeriodo,
  RespuestaLogin,
  Resumen,
  TableroDespachos,
} from '../types/modelos.ts';

// Cada función corresponde a un endpoint documentado en Swagger (/api/docs).
// El tipo entre <> es lo que responde la API; así cada pantalla sabe qué campos trae la respuesta.

export const authApi = {
  login: (correo: string, clave: string) => http.post<RespuestaLogin>('/auth/login', { correo, clave }).then((r) => r.data),
};

export const productosApi = {
  listar: (buscar?: string) => http.get<Producto[]>('/productos', { params: buscar ? { buscar } : {} }).then((r) => r.data),
  crear: (datos: DatosProducto) => http.post<Producto>('/productos', datos).then((r) => r.data),
  actualizar: (id: number, datos: Partial<DatosProducto>) => http.patch<Producto>(`/productos/${id}`, datos).then((r) => r.data),
};

export const inventarioApi = {
  existencias: () => http.get<Existencias>('/inventario').then((r) => r.data),
  movimientos: (productoId?: number) =>
    http.get<Movimiento[]>('/inventario/movimientos', { params: { productoId } }).then((r) => r.data),
  registrar: (movimiento: NuevoMovimiento) => http.post<Movimiento>('/inventario/movimientos', movimiento).then((r) => r.data),
};

export const clientesApi = {
  listar: () => http.get<Cliente[]>('/clientes').then((r) => r.data),
  crear: (datos: DatosCliente) => http.post<Cliente>('/clientes', datos).then((r) => r.data),
  actualizar: (id: number, datos: Partial<DatosCliente>) => http.patch<Cliente>(`/clientes/${id}`, datos).then((r) => r.data),
};

export const pedidosApi = {
  listar: (estado?: EstadoPedido | '') => http.get<Pedido[]>('/pedidos', { params: estado ? { estado } : {} }).then((r) => r.data),
  obtener: (id: number | string) => http.get<Pedido>(`/pedidos/${id}`).then((r) => r.data),
  crear: (pedido: NuevoPedido) => http.post<Pedido>('/pedidos', pedido).then((r) => r.data),
  cambiarEstado: (id: number, estado: EstadoPedido) => http.patch<Pedido>(`/pedidos/${id}/estado`, { estado }).then((r) => r.data),
};

export const despachosApi = {
  tablero: () => http.get<TableroDespachos>('/despachos').then((r) => r.data),
  asignar: (rutaId: number, pedidoIds: number[]) =>
    http.post<{ ruta: string; asignados: number }>(`/despachos/rutas/${rutaId}/pedidos`, { pedidoIds }).then((r) => r.data),
  salida: (rutaId: number) => http.post<{ despachados: number }>(`/despachos/rutas/${rutaId}/salida`).then((r) => r.data),
};

export const reportesApi = {
  resumen: () => http.get<Resumen>('/reportes/resumen').then((r) => r.data),
  periodo: (desde: string, hasta: string) => http.get<ReportePeriodo>('/reportes/periodo', { params: { desde, hasta } }).then((r) => r.data),
};
