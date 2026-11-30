import { Injectable, Logger, OnApplicationBootstrap } from '@nestjs/common';
import * as bcrypt from 'bcryptjs';
import { DataSource } from 'typeorm';
import { Cliente } from '../clientes/cliente.entity';
import { diaLocal, sumarDias } from '../common/fechas';
import { Rol } from '../common/rol.enum';
import { Ruta } from '../despachos/ruta.entity';
import { MovimientoInventario, TipoMovimiento } from '../inventario/movimiento.entity';
import { DetallePedido, EstadoPedido, EventoPedido, Pedido } from '../pedidos/pedido.entity';
import { DESCRIPCION_ESTADO } from '../pedidos/pedidos.service';
import { Producto } from '../productos/producto.entity';
import { Usuario } from '../usuarios/usuario.entity';

// [código, nombre, categoría, precio, mínimo, stock con el que debe quedar hoy]
const PRODUCTOS: [string, string, string, number, number, number][] = [
  ['ARR-500', 'Arroz blanco 500 g', 'Granos', 2900, 60, 38],
  ['FRI-500', 'Fríjol bola roja 500 g', 'Granos', 6900, 20, 8],
  ['LEN-500', 'Lenteja 500 g', 'Granos', 4100, 20, 64],
  ['ACE-1000', 'Aceite vegetal 1 L', 'Aceites', 9800, 40, 25],
  ['ACE-3000', 'Aceite vegetal 3 L', 'Aceites', 27500, 10, 18],
  ['AZU-1000', 'Azúcar 1 kg', 'Endulzantes', 4800, 50, 142],
  ['PAN-02', 'Panela x 2 und', 'Endulzantes', 5200, 30, 4],
  ['CAF-250', 'Café molido 250 g', 'Bebidas', 8400, 20, 60],
  ['CHO-250', 'Chocolate de mesa 250 g', 'Bebidas', 6200, 15, 33],
  ['LEC-1000', 'Leche larga vida 1 L', 'Lácteos', 4300, 60, 96],
  ['ATU-170', 'Atún en lata 170 g', 'Abarrotes', 5900, 30, 72],
  ['PAS-500', 'Pasta spaghetti 500 g', 'Abarrotes', 3100, 40, 110],
  ['SAL-1000', 'Sal refinada 1 kg', 'Abarrotes', 1900, 25, 80],
  ['JAB-BAR', 'Jabón en barra', 'Aseo', 3500, 25, 0],
  ['DET-1000', 'Detergente en polvo 1 kg', 'Aseo', 8700, 12, 36],
  ['PH-4', 'Papel higiénico x4', 'Aseo', 5600, 25, 22],
];

// [documento, negocio, contacto, teléfono, dirección, municipio, zona]
const CLIENTES: [string, string, string, string, string, string, string][] = [
  ['12134567', 'Tienda La Esquina', 'Marta Perdomo', '3104567890', 'Cra 5 # 12-30', 'Neiva', 'Norte'],
  ['36178901', 'Tienda San José', 'José Cerquera', '3112233445', 'Cl 21 # 8-14', 'Neiva', 'Norte'],
  ['900311222-5', 'Autoservicio La 21', 'Diana Losada', '3187776655', 'Cl 21 # 10-02', 'Neiva', 'Norte'],
  ['900456789-1', 'Minimercado El Ahorro', 'Rubén Tovar', '3145556677', 'Cra 7 # 6-45', 'Neiva', 'Centro'],
  ['36178900', 'Restaurante Doña Rosa', 'Rosa Rojas', '3209981122', 'Av. La Toma # 21-05', 'Neiva', 'Centro'],
  ['12987654', 'Cafetería El Parque', 'Hernando Silva', '3161234567', 'Cl 8 # 5-20', 'Neiva', 'Centro'],
  ['55123987', 'Tienda Mi Barrio', 'Gloria Charry', '3123456789', 'Cra 2 Sur # 15-30', 'Neiva', 'Sur'],
  ['901000777-3', 'Supermercado Los Andes', 'Fabio Andrade', '3176543210', 'Cl 26 Sur # 9-12', 'Neiva', 'Sur'],
  ['7712345', 'Granero El Huila', 'Ernesto Ramírez', '3015558899', 'Cra 7 # 25-40', 'Neiva', 'Oriente'],
  ['900888111-0', 'Panadería El Trigal', 'Liliana Muñoz', '3159990011', 'Cl 16 # 40-10', 'Neiva', 'Oriente'],
  ['901222333-4', 'Granero Rivera', 'Camilo Ospina', '3186654433', 'Calle 3 # 2-40', 'Rivera', 'Municipios'],
  ['900456123-1', 'Minimercado El Vecino', 'Jorge Cabrera', '3157778899', 'Calle 8 # 4-15', 'Campoalegre', 'Municipios'],
];

const RUTAS = [
  { nombre: 'Ruta Norte', zonas: 'Norte, Oriente', placa: 'NHU-123', conductor: 'Jorge Trujillo' },
  { nombre: 'Ruta Sur', zonas: 'Sur, Centro', placa: 'NHU-456', conductor: 'Pedro Losada' },
  { nombre: 'Ruta Municipios', zonas: 'Municipios', placa: 'NHU-789', conductor: 'Hernán Cuéllar' },
];

const VENDEDORES = [
  { nombre: 'Carlos Méndez', correo: 'vendedor@pedidossur.co', zonas: 'Norte,Oriente,Municipios' },
  { nombre: 'Luisa Peña', correo: 'luisa@pedidossur.co', zonas: 'Centro,Sur' },
];

/** Generador pseudoaleatorio con semilla: los datos de prueba salen iguales cada vez. */
function aleatorio(semilla: number) {
  return () => {
    semilla = (semilla + 0x6d2b79f5) | 0;
    let t = Math.imul(semilla ^ (semilla >>> 15), 1 | semilla);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const MIN = 60 * 1000;

const { ALISTADO, DESPACHADO, ENTREGADO } = EstadoPedido;
/** Estados por los que ya pasaron los pedidos de hoy (vacío = sigue pendiente). */
const HOY: EstadoPedido[][] = [[], [], [], [ALISTADO], [ALISTADO], [ALISTADO, DESPACHADO], [ALISTADO, DESPACHADO], [ALISTADO, DESPACHADO, ENTREGADO]];
/** Clientes (posición en CLIENTES) de los pedidos de hoy, en el mismo orden que HOY. */
const CLIENTES_HOY = [1, 3, 10, 6, 4, 0, 7, 5];
/** Autoservicio La 21: no pide desde hace más de una semana. */
const SIN_PEDIR = 2;

/** Hora de Colombia (UTC-5) de un día AAAA-MM-DD. */
const aLas = (dia: string, hora: number, minuto: number) =>
  new Date(`${dia}T${String(hora).padStart(2, '0')}:${String(minuto).padStart(2, '0')}:00-05:00`);

/**
 * Carga datos de prueba la primera vez que arranca la API (si la tabla de usuarios está vacía):
 * catálogo, clientes, rutas y dos semanas de pedidos con su historial, para que el inicio,
 * los despachos y los reportes tengan algo que mostrar.
 */
@Injectable()
export class SeedService implements OnApplicationBootstrap {
  private readonly log = new Logger('Seed');

  constructor(private readonly ds: DataSource) {}

  async onApplicationBootstrap() {
    const usuarios = this.ds.getRepository(Usuario);
    if (await usuarios.count()) return;

    const clave = await bcrypt.hash('Sur2026*', 10);
    await usuarios.save([
      { nombre: 'Andrés Polanía', correo: 'gerente@pedidossur.co', clave, rol: Rol.GERENTE },
      ...VENDEDORES.map((v) => ({ ...v, clave, rol: Rol.VENDEDOR })),
      { nombre: 'Wilson Trujillo', correo: 'bodega@pedidossur.co', clave, rol: Rol.BODEGA },
    ]);

    const productos = await this.ds.getRepository(Producto).save(
      PRODUCTOS.map(([codigo, nombre, categoria, precio, stockMinimo, stock]) => ({ codigo, nombre, categoria, precio, stockMinimo, stock })),
    );
    const clientes = await this.ds.getRepository(Cliente).save(
      CLIENTES.map(([documento, nombre, contacto, telefono, direccion, municipio, zona]) => ({
        documento, nombre, contacto, telefono, direccion, municipio, zona,
      })),
    );
    const rutas = await this.ds.getRepository(Ruta).save(RUTAS);
    const rutaDe = (zona: string) => rutas.find((r) => r.zonas.includes(zona))!;
    const vendedorDe = (zona: string) => VENDEDORES.find((v) => v.zonas.includes(zona))!.nombre;

    await this.crearHistorial(productos, clientes, rutaDe, vendedorDe);
    this.log.log('Datos de prueba cargados (clave de todos los usuarios: Sur2026*)');
  }

  private async crearHistorial(
    productos: Producto[],
    clientes: Cliente[],
    rutaDe: (zona: string) => Ruta,
    vendedorDe: (zona: string) => string,
  ) {
    const azar = aleatorio(2026);
    const entero = (min: number, max: number) => min + Math.floor(azar() * (max - min + 1));
    const elegir = <T>(lista: T[]) => lista[Math.floor(azar() * lista.length)];

    const ahora = Date.now();
    const hoy = diaLocal();
    const vendido = new Map<number, number>();
    const movimientos: Partial<MovimientoInventario>[] = [];
    const pedidos: Pedido[] = [];
    const repo = this.ds.getRepository(Pedido);
    const conStock = productos.filter((p) => p.stock > 0);

    for (let atras = 13; atras >= 0; atras--) {
      const dia = sumarDias(hoy, -atras);
      const cuantos = atras === 0 ? HOY.length : entero(3, 6);
      for (let n = 0; n < cuantos; n++) {
        // Hoy solo pidieron algunos clientes, y uno lleva más de una semana sin pedir,
        // para que la ruta del vendedor muestre clientes "Listo", "Visitar" y "Pendiente"
        const cliente = atras === 0 ? clientes[CLIENTES_HOY[n]] : elegir(atras < 9 ? clientes.filter((c, i) => i !== SIN_PEDIR) : clientes);
        const vendedor = vendedorDe(cliente.zona);
        // Los pedidos de hoy se reparten en las últimas horas para que nunca queden en el futuro;
        // los que ya salieron se crearon más temprano
        const creado =
          atras === 0
            ? new Date(ahora - (HOY[n].length >= 2 ? entero(330, 420) : entero(20, 280)) * MIN)
            : aLas(dia, entero(7, 16), entero(0, 59));

        const elegidos = new Set<Producto>();
        const lineas = entero(2, 5);
        while (elegidos.size < lineas) elegidos.add(elegir(atras <= 1 ? conStock : productos));
        const detalles = [...elegidos].map((producto) => {
          const cantidad = entero(2, 24);
          return Object.assign(new DetallePedido(), { producto, cantidad, precioUnitario: producto.precio, subtotal: producto.precio * cantidad });
        });

        // Estado según la antigüedad: lo viejo ya se entregó; lo de hoy está repartido entre bodega y ruta
        const completo = [EstadoPedido.ALISTADO, EstadoPedido.DESPACHADO, EstadoPedido.ENTREGADO];
        let estados: EstadoPedido[];
        if (atras >= 2) estados = azar() < 0.07 ? [EstadoPedido.CANCELADO] : completo;
        else if (atras === 1) estados = n === 0 ? completo.slice(0, 2) : completo;
        else estados = HOY[n];

        const eventos: EventoPedido[] = [
          Object.assign(new EventoPedido(), { estado: EstadoPedido.PENDIENTE, descripcion: 'Pedido recibido', usuario: vendedor, fecha: creado }),
        ];
        let momento = +creado;
        const ruta = rutaDe(cliente.zona);
        let asignada: Ruta | null = null;
        for (const estado of estados) {
          if (estado === EstadoPedido.DESPACHADO) {
            // La asignación a la ruta queda justo antes de la salida
            asignada = ruta;
            momento += entero(10, 60) * MIN;
            eventos.push(Object.assign(new EventoPedido(), { estado: EstadoPedido.ALISTADO, descripcion: `Asignado a ${ruta.nombre}`, usuario: 'Wilson Trujillo', fecha: new Date(Math.min(momento, ahora - 4 * MIN)) }));
          }
          momento += (estado === EstadoPedido.ENTREGADO ? entero(90, 300) : entero(30, 180)) * MIN;
          const usuario = estado === EstadoPedido.CANCELADO ? 'Andrés Polanía' : 'Wilson Trujillo';
          eventos.push(Object.assign(new EventoPedido(), { estado, descripcion: DESCRIPCION_ESTADO[estado], usuario, fecha: new Date(Math.min(momento, ahora - 2 * MIN)) }));
        }
        // Algunos alistados de hoy ya tienen ruta; el resto queda para el tablero de despachos
        if (atras === 0 && n === 4) asignada = ruta;
        const estado = eventos[eventos.length - 1].estado;
        const ultimo = eventos[eventos.length - 1].fecha;

        pedidos.push(
          repo.create({
            cliente,
            vendedor,
            estado,
            ruta: asignada,
            detalles,
            eventos,
            total: detalles.reduce((s, d) => s + d.subtotal, 0),
            fechaEntrega: sumarDias(diaLocal(creado), 1),
            observaciones: azar() < 0.25 ? elegir(['Entregar antes de las 10 a. m.', 'Llamar al llegar', 'Recibe el administrador']) : undefined,
            fecha: creado,
            actualizado: ultimo,
          }),
        );

        for (const d of detalles) {
          movimientos.push({ producto: d.producto, tipo: TipoMovimiento.SALIDA, cantidad: d.cantidad, usuario: vendedor, fecha: creado });
          if (estado === EstadoPedido.CANCELADO) {
            movimientos.push({ producto: d.producto, tipo: TipoMovimiento.ENTRADA, cantidad: d.cantidad, usuario: 'Andrés Polanía', fecha: ultimo });
          } else {
            vendido.set(d.producto.id, (vendido.get(d.producto.id) ?? 0) + d.cantidad);
          }
        }
      }
    }

    const guardados = await repo.save(pedidos);
    // Los movimientos de pedidos llevan el número que les dio la base de datos
    let i = 0;
    for (const p of guardados) {
      for (const d of p.detalles) {
        movimientos[i++].motivo = `Pedido #${p.id}`;
        if (p.estado === EstadoPedido.CANCELADO) movimientos[i++].motivo = `Pedido #${p.id} cancelado`;
      }
    }

    // El inventario inicial es lo que hay hoy más lo que se vendió en estas dos semanas
    const inicio = aLas(sumarDias(hoy, -14), 6, 30);
    const iniciales = productos.map((producto) => ({
      producto,
      tipo: TipoMovimiento.ENTRADA,
      cantidad: producto.stock + (vendido.get(producto.id) ?? 0),
      motivo: 'Inventario inicial',
      usuario: 'Wilson Trujillo',
      fecha: inicio,
    }));
    await this.ds.getRepository(MovimientoInventario).save([...iniciales, ...movimientos]);
  }
}
