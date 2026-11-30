import { Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query } from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiConflictResponse,
  ApiCreatedResponse,
  ApiNotFoundResponse,
  ApiOkResponse,
  ApiOperation,
  ApiQuery,
  ApiTags,
} from '@nestjs/swagger';
import { Roles } from '../common/decoradores';
import { Rol } from '../common/rol.enum';
import { ActualizarProductoDto, CrearProductoDto } from './producto.dto';
import { Producto } from './producto.entity';
import { ProductosService } from './productos.service';

@ApiTags('productos')
@ApiBearerAuth()
@Controller('productos')
export class ProductosController {
  constructor(private readonly productos: ProductosService) {}

  @Get()
  @ApiOperation({ summary: 'Lista los productos (filtro opcional por nombre, código o categoría)' })
  @ApiQuery({ name: 'buscar', required: false, example: 'arroz' })
  @ApiOkResponse({ type: [Producto] })
  listar(@Query('buscar') buscar?: string) {
    return this.productos.listar(buscar);
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consulta un producto por id' })
  @ApiOkResponse({ type: Producto })
  @ApiNotFoundResponse({ description: 'El producto no existe' })
  obtener(@Param('id', ParseIntPipe) id: number) {
    return this.productos.obtener(id);
  }

  @Post()
  @Roles(Rol.GERENTE, Rol.BODEGA)
  @ApiOperation({ summary: 'Crea un producto (gerente o bodega)' })
  @ApiCreatedResponse({ type: Producto })
  @ApiConflictResponse({ description: 'El código ya existe' })
  crear(@Body() dto: CrearProductoDto) {
    return this.productos.crear(dto);
  }

  @Patch(':id')
  @Roles(Rol.GERENTE, Rol.BODEGA)
  @ApiOperation({ summary: 'Actualiza precio, stock u otros datos del producto' })
  @ApiOkResponse({ type: Producto })
  actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarProductoDto) {
    return this.productos.actualizar(id, dto);
  }

  @Delete(':id')
  @Roles(Rol.GERENTE)
  @ApiOperation({ summary: 'Desactiva un producto (solo gerente)' })
  @ApiOkResponse({ type: Producto })
  desactivar(@Param('id', ParseIntPipe) id: number) {
    return this.productos.desactivar(id);
  }
}
