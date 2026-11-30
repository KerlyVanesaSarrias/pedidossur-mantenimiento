import { BadRequestException, Body, Controller, Get, Injectable, Module, NotFoundException, Post, Query, Req } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiProperty, ApiPropertyOptional, ApiQuery, ApiTags } from '@nestjs/swagger';
import { InjectRepository, TypeOrmModule } from '@nestjs/typeorm';
import { IsEnum, IsInt, IsNotEmpty, IsString, Min } from 'class-validator';
import { DataSource, In, Repository } from 'typeorm';
import { Roles } from '../common/decoradores';
import { Rol } from '../common/rol.enum';
import { EstadoPedido, Pedido } from '../pedidos/pedido.entity';
import { Producto } from '../productos/producto.entity';
import { MovimientoInventario, TipoMovimiento } from './movimiento.entity';

export class RegistrarMovimientoDto {
  @ApiProperty({ example: 1 })
  @IsInt()
  productoId: number;

  @ApiProperty({ enum: TipoMovimiento, example: TipoMovimiento.ENTRADA })
  @IsEnum(TipoMovimiento, { message: 'El tipo debe ser ENTRADA o SALIDA' })
  tipo: TipoMovimiento;

  @ApiProperty({ example: 50 })
  @IsInt()
  @Min(1, { message: 'La cantidad mínima es 1' })
  cantidad: number;

  @ApiProperty({ example: 'Compra a proveedor' })
  @IsString()
  @IsNotEmpty({ message: 'Escribe el motivo del movimiento' })
  motivo: string;
}

/** Una fila de la tabla de existencias. */
class ExistenciaDto {
  @ApiProperty() id: number;
  @ApiProperty({ example: 'ARR-500' }) codigo: string;
  @ApiProperty({ example: 'Arroz blanco 500 g' }) nombre: string;
  @ApiProperty({ example: 'Granos' }) categoria: string;
  @ApiProperty({ example: 2600 }) precio: number;
  @ApiProperty({ example: 38, description: 'Unidades libres en bodega' }) disponible: number;
  @ApiProperty({ example: 12, description: 'Unidades en pedidos pendientes o alistados' }) reservado: number;
  @ApiProperty({ example: 60 }) minimo: number;
  @ApiProperty({ enum: ['NORMAL', 'BAJO', 'AGOTADO'] }) estado: string;
  @ApiPropertyOptional() ultimoMovimiento?: Date;
}

@Injectable()
export class InventarioService {
  constructor(
    @InjectRepository(MovimientoInventario) private readonly movimientos: Repository<MovimientoInventario>,
    private readonly ds: DataSource,
  ) {}

  /** Existencias con lo reservado por pedidos que aún no salen de bodega. */
  async existencias() {
    const productos = await this.ds.getRepository(Producto).find({ where: { activo: true }, order: { nombre: 'ASC' } });
    const abiertos = await this.ds
      .getRepository(Pedido)
      .findBy({ estado: In([EstadoPedido.PENDIENTE, EstadoPedido.ALISTADO]) });
    const movimientos = await this.movimientos.find({ order: { fecha: 'DESC', id: 'DESC' } });

    const reservado = new Map<number, number>();
    for (const p of abiertos) {
      for (const d of p.detalles) reservado.set(d.producto.id, (reservado.get(d.producto.id) ?? 0) + d.cantidad);
    }
    // Como vienen del más reciente al más antiguo, el primero de cada producto es el último movimiento
    const ultimo = new Map<number, Date>();
    for (const m of movimientos) if (!ultimo.has(m.producto.id)) ultimo.set(m.producto.id, m.fecha);

    const filas: ExistenciaDto[] = productos.map((p) => ({
      id: p.id,
      codigo: p.codigo,
      nombre: p.nombre,
      categoria: p.categoria,
      precio: p.precio,
      disponible: p.stock,
      reservado: reservado.get(p.id) ?? 0,
      minimo: p.stockMinimo,
      estado: p.stock === 0 ? 'AGOTADO' : p.stock <= p.stockMinimo ? 'BAJO' : 'NORMAL',
      ultimoMovimiento: ultimo.get(p.id),
    }));

    return {
      indicadores: {
        referencias: filas.length,
        stockBajo: filas.filter((f) => f.estado === 'BAJO').length,
        agotadas: filas.filter((f) => f.estado === 'AGOTADO').length,
        valor: filas.reduce((s, f) => s + (f.disponible + f.reservado) * f.precio, 0),
      },
      productos: filas,
    };
  }

  listarMovimientos(productoId?: number) {
    return this.movimientos.find({
      where: productoId ? { producto: { id: productoId } } : {},
      order: { fecha: 'DESC', id: 'DESC' },
      take: 50,
    });
  }

  /** Entrada (compra, devolución) o salida (avería, ajuste) que no viene de un pedido. */
  registrar(dto: RegistrarMovimientoDto, usuario: string) {
    return this.ds.transaction(async (em) => {
      const producto = await em.findOneBy(Producto, { id: dto.productoId });
      if (!producto) throw new NotFoundException('El producto no existe');
      if (dto.tipo === TipoMovimiento.SALIDA && dto.cantidad > producto.stock) {
        throw new BadRequestException(`Solo hay ${producto.stock} unidades de ${producto.nombre}`);
      }
      producto.stock += dto.tipo === TipoMovimiento.ENTRADA ? dto.cantidad : -dto.cantidad;
      await em.save(producto);
      return em.save(em.create(MovimientoInventario, { ...dto, producto, usuario }));
    });
  }
}

@ApiTags('inventario')
@ApiBearerAuth()
@Controller('inventario')
class InventarioController {
  constructor(private readonly inventario: InventarioService) {}

  @Get()
  @ApiOperation({ summary: 'Existencias: disponible, reservado, mínimo y último movimiento de cada producto' })
  @ApiOkResponse({ type: [ExistenciaDto], description: 'Indicadores y tabla de existencias' })
  existencias() {
    return this.inventario.existencias();
  }

  @Get('movimientos')
  @ApiOperation({ summary: 'Últimos 50 movimientos (kardex), opcionalmente de un producto' })
  @ApiQuery({ name: 'productoId', required: false, example: 1 })
  @ApiOkResponse({ type: [MovimientoInventario] })
  movimientos(@Query('productoId') productoId?: string) {
    return this.inventario.listarMovimientos(productoId ? Number(productoId) : undefined);
  }

  @Post('movimientos')
  @Roles(Rol.BODEGA, Rol.GERENTE)
  @ApiOperation({ summary: 'Registra una entrada o salida de bodega y actualiza el stock' })
  @ApiCreatedResponse({ type: MovimientoInventario })
  registrar(@Body() dto: RegistrarMovimientoDto, @Req() req: any) {
    return this.inventario.registrar(dto, req.usuario.nombre);
  }
}

@Module({
  imports: [TypeOrmModule.forFeature([MovimientoInventario])],
  controllers: [InventarioController],
  providers: [InventarioService],
})
export class InventarioModule {}
