import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, Query, Req } from '@nestjs/common';
import {
  ApiBadRequestResponse,
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../common/decoradores';
import { Rol } from '../common/rol.enum';
import { CambiarEstadoDto, CrearPedidoDto } from './pedido.dto';
import { EstadoPedido, Pedido } from './pedido.entity';
import { PedidosService } from './pedidos.service';

@ApiTags('pedidos')
@ApiBearerAuth()
@Controller('pedidos')
export class PedidosController {
  constructor(private readonly pedidos: PedidosService) {}

  @Get()
  @ApiOperation({ summary: 'Lista los pedidos, del más reciente al más antiguo' })
  @ApiQuery({ name: 'estado', required: false, enum: EstadoPedido })
  @ApiOkResponse({ type: [Pedido] })
  listar(@Query('estado') estado?: EstadoPedido) {
    return this.pedidos.listar(estado);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Detalle de un pedido con sus productos e historial' })
  @ApiOkResponse({ type: Pedido })
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.pedidos.obtener(id);
  }

  @Post()
  @Roles(Rol.VENDEDOR, Rol.GERENTE)
  @ApiOperation({ summary: 'Registra un pedido y descuenta el inventario' })
  @ApiCreatedResponse({ type: Pedido })
  @ApiBadRequestResponse({ description: 'Datos inválidos o stock insuficiente' })
  crear(@Body() dto: CrearPedidoDto, @Req() req: any) {
    return this.pedidos.crear(dto, req.usuario.nombre);
  }

  @Patch(':id/estado')
  @Roles(Rol.BODEGA, Rol.GERENTE)
  @ApiOperation({ summary: 'Cambia el estado del pedido (alistado, despachado, entregado o cancelado)' })
  @ApiOkResponse({ type: Pedido })
  @ApiBadRequestResponse({ description: 'El cambio de estado no está permitido' })
  cambiarEstado(@Param('id', ParseIntPipe) id: number, @Body() dto: CambiarEstadoDto, @Req() req: any) {
    return this.pedidos.cambiarEstado(id, dto.estado, req.usuario.nombre);
  }
}
