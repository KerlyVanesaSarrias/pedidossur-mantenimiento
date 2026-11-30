import { BadRequestException, Body, Controller, Get, Injectable, Module, NotFoundException, Param, ParseIntPipe, Post, Req } from '@nestjs/common';
import { ApiBadRequestResponse, ApiBearerAuth, ApiOkResponse, ApiOperation, ApiProperty, ApiTags } from '@nestjs/swagger';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ArrayMinSize, IsInt } from 'class-validator';
import { DataSource, In, IsNull } from 'typeorm';
import { Roles } from '../common/decoradores';
import { diaLocal } from '../common/fechas';
import { Rol } from '../common/rol.enum';
import { EstadoPedido, EventoPedido, Pedido } from '../pedidos/pedido.entity';
import { PedidosService } from '../pedidos/pedidos.service';
import { PedidosModule } from '../pedidos/pedidos.module';
import { Ruta } from './ruta.entity';

export class AsignarPedidosDto {
  @ApiProperty({ example: [3, 5], description: 'Pedidos que se suben a la ruta' })
  @IsInt({ each: true })
  @ArrayMinSize(1, { message: 'Selecciona al menos un pedido' })
  pedidoIds: number[];
}

/** Estados en los que un pedido todavía se puede asignar a una ruta. */
const SIN_SALIR = [EstadoPedido.PENDIENTE, EstadoPedido.ALISTADO];

@Injectable()
export class DespachosService {
  constructor(
    private readonly ds: DataSource,
    private readonly pedidosService: PedidosService,
  ) {}

  /** Tablero del día: pedidos sin ruta y avance de cada ruta. */
  async tablero() {
    const pedidos = this.ds.getRepository(Pedido);
    const hoy = diaLocal();
    const sinAsignar = await pedidos.find({
      where: { estado: In(SIN_SALIR), ruta: IsNull() },
      order: { fecha: 'ASC' },
    });
    const rutas = await this.ds.getRepository(Ruta).find({ order: { id: 'ASC' } });
    const asignados = await pedidos.find({
      where: { ruta: { id: In(rutas.map((r) => r.id)) }, estado: In([...SIN_SALIR, EstadoPedido.DESPACHADO, EstadoPedido.ENTREGADO]) },
      order: { id: 'ASC' },
    });

    return {
      sinAsignar,
      rutas: rutas.map((ruta) => {
        // Las entregas de días anteriores ya no cuentan en el avance de hoy
        const deHoy = asignados.filter(
          (p) => p.ruta?.id === ruta.id && (p.estado !== EstadoPedido.ENTREGADO || diaLocal(p.actualizado) === hoy),
        );
        return {
          ...ruta,
          pedidos: deHoy,
          total: deHoy.length,
          entregados: deHoy.filter((p) => p.estado === EstadoPedido.ENTREGADO).length,
          valor: deHoy.reduce((s, p) => s + p.total, 0),
        };
      }),
    };
  }

  async asignar(rutaId: number, pedidoIds: number[], usuario: string) {
    return this.ds.transaction(async (em) => {
      const ruta = await em.findOneBy(Ruta, { id: rutaId });
      if (!ruta) throw new NotFoundException('La ruta no existe');
      const pedidos = await em.findBy(Pedido, { id: In(pedidoIds) });
      if (pedidos.length !== pedidoIds.length) throw new NotFoundException('Alguno de los pedidos no existe');
      for (const p of pedidos) {
        if (!SIN_SALIR.includes(p.estado)) {
          throw new BadRequestException(`El pedido #${p.id} está ${p.estado} y ya no se puede asignar`);
        }
        p.ruta = ruta;
        p.eventos.push(em.create(EventoPedido, { estado: p.estado, descripcion: `Asignado a ${ruta.nombre}`, usuario }));
      }
      await em.save(pedidos);
      return { ruta: ruta.nombre, asignados: pedidos.length };
    });
  }

  /** El camión sale: los pedidos alistados de la ruta pasan a DESPACHADO. */
  async salida(rutaId: number, usuario: string) {
    const pedidos = await this.ds
      .getRepository(Pedido)
      .findBy({ ruta: { id: rutaId }, estado: EstadoPedido.ALISTADO });
    if (!pedidos.length) throw new BadRequestException('La ruta no tiene pedidos alistados para despachar');
    for (const p of pedidos) await this.pedidosService.cambiarEstado(p.id, EstadoPedido.DESPACHADO, usuario);
    return { despachados: pedidos.length };
  }
}

@ApiTags('despachos')
@ApiBearerAuth()
@Controller('despachos')
class DespachosController {
  constructor(private readonly despachos: DespachosService) {}

  @Get()
  @ApiOperation({ summary: 'Pedidos sin ruta y avance de cada ruta del día' })
  @ApiOkResponse({ description: '{ sinAsignar: Pedido[], rutas: [...] }' })
  tablero() {
    return this.despachos.tablero();
  }

  @Post('rutas/:id/pedidos')
  @Roles(Rol.BODEGA, Rol.GERENTE)
  @ApiOperation({ summary: 'Asigna pedidos pendientes o alistados a una ruta' })
  @ApiBadRequestResponse({ description: 'Algún pedido ya salió o fue cancelado' })
  asignar(@Param('id', ParseIntPipe) id: number, @Body() dto: AsignarPedidosDto, @Req() req: any) {
    return this.despachos.asignar(id, dto.pedidoIds, req.usuario.nombre);
  }

  @Post('rutas/:id/salida')
  @Roles(Rol.BODEGA, Rol.GERENTE)
  @ApiOperation({ summary: 'Marca la salida del camión: los pedidos alistados quedan en ruta' })
  salida(@Param('id', ParseIntPipe) id: number, @Req() req: any) {
    return this.despachos.salida(id, req.usuario.nombre);
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([Ruta]), PedidosModule],
  controllers: [DespachosController],
  providers: [DespachosService],
})
export class DespachosModule {}
