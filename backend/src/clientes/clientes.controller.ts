import { Body, ConflictException, Controller, Get, NotFoundException, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ActualizarClienteDto, CrearClienteDto } from './cliente.dto';
import { Cliente } from './cliente.entity';

// El módulo de clientes es sencillo, así que el controlador usa el repositorio directamente.
@ApiTags('clientes')
@ApiBearerAuth()
@Controller('clientes')
export class ClientesController {
  constructor(@InjectRepository(Cliente) private readonly repo: Repository<Cliente>) {}

  @Get()
  @ApiOperation({ summary: 'Lista los clientes ordenados por nombre' })
  @ApiOkResponse({ type: [Cliente] })
  listar() {
    return this.repo.find({ order: { nombre: 'ASC' } });
  }

  @Get(':id')
  @ApiOperation({ summary: 'Consulta un cliente' })
  @ApiOkResponse({ type: Cliente })
  async obtener(@Param('id', ParseIntPipe) id: number) {
    const cliente = await this.repo.findOneBy({ id });
    if (!cliente) throw new NotFoundException(`No existe el cliente ${id}`);
    return cliente;
  }

  @Post()
  @ApiOperation({ summary: 'Registra un cliente nuevo' })
  @ApiCreatedResponse({ type: Cliente })
  async crear(@Body() dto: CrearClienteDto) {
    if (await this.repo.existsBy({ documento: dto.documento })) {
      throw new ConflictException('Ya existe un cliente con ese documento');
    }
    return this.repo.save(this.repo.create(dto));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualiza los datos de un cliente' })
  @ApiOkResponse({ type: Cliente })
  async actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarClienteDto) {
    const cliente = await this.obtener(id);
    return this.repo.save(Object.assign(cliente, dto));
  }
}
