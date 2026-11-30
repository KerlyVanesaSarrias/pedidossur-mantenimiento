import { BadRequestException, Controller, Get, Module, Query } from '@nestjs/common';
import { ApiBearerAuth, ApiOkResponse, ApiOperation, ApiQuery, ApiTags } from '@nestjs/swagger';
import { DataSource } from 'typeorm';
import { Roles } from '../common/decoradores';
import { diaLocal, rangoDias, sumarDias } from '../common/fechas';
import { Rol } from '../common/rol.enum';
import { Producto } from '../productos/producto.entity';
import { EstadoPedido, Pedido } from '../pedidos/pedido.entity';

/** Agrupa y suma: devuelve [{ clave, pedidos, ventas }] ordenado por ventas. */
function agrupar(pedidos: Pedido[], clave: (p: Pedido) => string) {
  const mapa = new Map<string, { clave: string; pedidos: number; ventas: number }>();
  for (const p of pedidos) {
    const k = clave(p);
    const fila = mapa.get(k) ?? { clave: k, pedidos: 0, ventas: 0 };
    fila.pedidos += 1;
    fila.ventas += p.total;
    mapa.set(k, fila);
  }
  return [...mapa.values()].sort((a, b) => b.ventas - a.ventas);
}

const vigente = (p: Pedido) => p.estado !== EstadoPedido.CANCELADO;
const sumar = (pedidos: Pedido[]) => pedidos.filter(vigente).reduce((s, p) => s + p.total, 0);

@ApiTags('reportes')
@ApiBearerAuth()
@Controller('reportes')
class ReportesController {
  constructor(private readonly ds: DataSource) {}

  @Get('resumen')
  @ApiOperation({ summary: 'Indicadores para la pantalla de inicio' })
  @ApiOkResponse({ description: 'Pedidos y ventas de hoy, pendientes, últimos pedidos, alertas de stock y ventas de la semana' })
  async resumen() {
    const pedidos = await this.ds.getRepository(Pedido).find({ order: { fecha: 'DESC', id: 'DESC' } });
    const productos = await this.ds.getRepository(Producto).findBy({ activo: true });

    const hoy = diaLocal();
    const ayer = sumarDias(hoy, -1);
    const delDia = (dia: string) => pedidos.filter((p) => diaLocal(p.fecha) === dia);

    const porEstado = Object.values(EstadoPedido).reduce(
      (acc, e) => ({ ...acc, [e]: pedidos.filter((p) => p.estado === e).length }),
      {} as Record<EstadoPedido, number>,
    );
    const porDespachar = pedidos.filter((p) => p.estado === EstadoPedido.PENDIENTE || p.estado === EstadoPedido.ALISTADO);
    const haceUnDia = Date.now() - 24 * 60 * 60 * 1000;
    const bajoStock = productos
      .filter((p) => p.stock <= p.stockMinimo)
      .sort((a, b) => a.stock / a.stockMinimo - b.stock / b.stockMinimo)
      .map(({ id, codigo, nombre, stock, stockMinimo }) => ({ id, codigo, nombre, stock, stockMinimo }));

    return {
      totalPedidos: pedidos.length,
      ventas: sumar(pedidos),
      porEstado,
      productosActivos: productos.length,
      bajoStock,
      hoy: {
        pedidos: delDia(hoy).length,
        ventas: sumar(delDia(hoy)),
        pedidosAyer: delDia(ayer).length,
        ventasAyer: sumar(delDia(ayer)),
      },
      porDespachar: porDespachar.length,
      demorados: porDespachar.filter((p) => +new Date(p.fecha) < haceUnDia).length,
      ultimos: pedidos.slice(0, 5),
      semana: rangoDias(sumarDias(hoy, -6), hoy).map((dia) => ({ dia, pedidos: delDia(dia).length, ventas: sumar(delDia(dia)) })),
    };
  }

  @Get('periodo')
  @Roles(Rol.GERENTE)
  @ApiOperation({ summary: 'Reporte de ventas de un periodo: por día, zona, producto, cliente y vendedor (gerente)' })
  @ApiQuery({ name: 'desde', required: false, example: '2026-11-01', description: 'Por defecto, hace 13 días' })
  @ApiQuery({ name: 'hasta', required: false, example: '2026-11-28', description: 'Por defecto, hoy' })
  async periodo(@Query('desde') desde?: string, @Query('hasta') hasta?: string) {
    const fin = hasta ?? diaLocal();
    const inicio = desde ?? sumarDias(fin, -13);
    const formatoDia = /^\d{4}-\d{2}-\d{2}$/;
    if (!formatoDia.test(inicio) || !formatoDia.test(fin)) throw new BadRequestException('Usa fechas AAAA-MM-DD');
    if (inicio > fin) throw new BadRequestException('La fecha inicial es posterior a la final');

    const todos = await this.ds.getRepository(Pedido).find();
    const enRango = todos.filter((p) => {
      const d = diaLocal(p.fecha);
      return d >= inicio && d <= fin;
    });
    const vigentes = enRango.filter(vigente);
    const ventas = sumar(vigentes);

    // Por producto se suman las líneas de detalle, no el total del pedido
    const productos = new Map<number, { codigo: string; nombre: string; unidades: number; ventas: number }>();
    for (const p of vigentes) {
      for (const d of p.detalles) {
        const fila = productos.get(d.producto.id) ?? { codigo: d.producto.codigo, nombre: d.producto.nombre, unidades: 0, ventas: 0 };
        fila.unidades += d.cantidad;
        fila.ventas += d.subtotal;
        productos.set(d.producto.id, fila);
      }
    }

    return {
      desde: inicio,
      hasta: fin,
      indicadores: {
        ventas,
        pedidos: enRango.length,
        ticketPromedio: vigentes.length ? Math.round(ventas / vigentes.length) : 0,
        cancelados: enRango.length ? Math.round((1000 * (enRango.length - vigentes.length)) / enRango.length) / 10 : 0,
      },
      porDia: rangoDias(inicio, fin).map((dia) => {
        const delDia = vigentes.filter((p) => diaLocal(p.fecha) === dia);
        return { dia, pedidos: delDia.length, ventas: sumar(delDia) };
      }),
      porZona: agrupar(vigentes, (p) => p.cliente.zona).map(({ clave, ...r }) => ({ zona: clave, ...r })),
      productos: [...productos.values()].sort((a, b) => b.ventas - a.ventas),
      clientes: agrupar(vigentes, (p) => `${p.cliente.nombre}|${p.cliente.zona}`).map(({ clave, ...r }) => {
        const [nombre, zona] = clave.split('|');
        return { nombre, zona, ...r };
      }),
      vendedores: agrupar(vigentes, (p) => p.vendedor).map(({ clave, ...r }) => ({ nombre: clave, ...r })),
    };
  }
}

@Module({ controllers: [ReportesController] })
export class ReportesModule {}
