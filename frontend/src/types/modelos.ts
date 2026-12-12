/**
 * Modelos que devuelve la API de PedidosSur.
 * Salen de las entidades y DTO del back-end (backend/src/**\/*.entity.ts y *.dto.ts),
 * así que si allá cambia un campo, aquí también tiene que cambiar.
 * Las fechas llegan como texto ISO porque viajan en JSON.
 */

export type Rol = 'GERENTE' | 'VENDEDOR' | 'BODEGA';

export type EstadoPedido = 'PENDIENTE' | 'ALISTADO' | 'DESPACHADO' | 'ENTREGADO' | 'CANCELADO';

export type TipoMovimiento = 'ENTRADA' | 'SALIDA';

export type EstadoStock = 'NORMAL' | 'BAJO' | 'AGOTADO';

export interface Usuario {
  id: number;
  nombre: string;
  correo: string;
  rol: Rol;
  zonas: string[];
}

export interface RespuestaLogin {
  token: string;
  usuario: Usuario;
}

export interface Producto {
  id: number;
  codigo: string;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  stockMinimo: number;
  activo: boolean;
}

export type DatosProducto = Omit<Producto, 'id' | 'stockMinimo' | 'activo'> & Partial<Pick<Producto, 'stockMinimo' | 'activo'>>;

export interface Cliente {
  id: number;
  documento: string;
  nombre: string;
  contacto: string;
  telefono: string;
  direccion: string;
  municipio: string;
  zona: string;
}

export type DatosCliente = Omit<Cliente, 'id'>;

export interface Ruta {
  id: number;
  nombre: string;
  zonas: string;
  placa: string;
  conductor: string;
}

export interface DetallePedido {
  id: number;
  producto: Producto;
  cantidad: number;
  precioUnitario: number;
  subtotal: number;
}

export interface EventoPedido {
  id: number;
  estado: EstadoPedido;
  descripcion: string;
  usuario: string;
  fecha: string;
}

export interface Pedido {
  id: number;
  cliente: Cliente;
  vendedor: string;
  estado: EstadoPedido;
  observaciones?: string | null;
  fechaEntrega?: string | null;
  total: number;
  ruta?: Ruta | null;
  fecha: string;
  actualizado: string;
  detalles: DetallePedido[];
  eventos: EventoPedido[];
}

export interface ItemPedido {
  productoId: number;
  cantidad: number;
}

export interface NuevoPedido {
  clienteId: number;
  items: ItemPedido[];
  observaciones?: string;
  fechaEntrega?: string;
}

export interface Existencia {
  id: number;
  codigo: string;
  nombre: string;
  categoria: string;
  precio: number;
  disponible: number;
  reservado: number;
  minimo: number;
  estado: EstadoStock;
  ultimoMovimiento?: string;
}

export interface Existencias {
  indicadores: { referencias: number; stockBajo: number; agotadas: number; valor: number };
  productos: Existencia[];
}

export interface Movimiento {
  id: number;
  producto: Producto;
  tipo: TipoMovimiento;
  cantidad: number;
  motivo: string;
  usuario: string;
  fecha: string;
}

export interface NuevoMovimiento {
  productoId: number;
  tipo: TipoMovimiento;
  cantidad: number;
  motivo: string;
}

export interface RutaDelTablero extends Ruta {
  pedidos: Pedido[];
  total: number;
  entregados: number;
  valor: number;
}

export interface TableroDespachos {
  sinAsignar: Pedido[];
  rutas: RutaDelTablero[];
}

/** Ventas de un día: la usan el gráfico de la semana y el de los reportes. */
export interface VentasDia {
  dia: string;
  pedidos: number;
  ventas: number;
}

export interface Resumen {
  totalPedidos: number;
  ventas: number;
  porEstado: Record<EstadoPedido, number>;
  productosActivos: number;
  bajoStock: Pick<Producto, 'id' | 'codigo' | 'nombre' | 'stock' | 'stockMinimo'>[];
  hoy: { pedidos: number; ventas: number; pedidosAyer: number; ventasAyer: number };
  porDespachar: number;
  demorados: number;
  ultimos: Pedido[];
  semana: VentasDia[];
}

export interface FilaVentas {
  pedidos: number;
  ventas: number;
}

export interface ReportePeriodo {
  desde: string;
  hasta: string;
  indicadores: { ventas: number; pedidos: number; ticketPromedio: number; cancelados: number };
  porDia: VentasDia[];
  porZona: (FilaVentas & { zona: string })[];
  productos: { codigo: string; nombre: string; unidades: number; ventas: number }[];
  clientes: (FilaVentas & { nombre: string; zona: string })[];
  vendedores: (FilaVentas & { nombre: string })[];
}

/** Evento de cambio de los campos de formulario (input, select o textarea). */
export type CambioCampo = import('react').ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>;

/** Aviso que se muestra con el componente Mensaje. */
export interface Aviso {
  tipo: 'ok' | 'error' | 'info';
  texto: string;
}
