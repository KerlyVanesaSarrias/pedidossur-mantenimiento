import { Body, ConflictException, Controller, Get, NotFoundException, Param, ParseIntPipe, Patch, Post } from '@nestjs/common';
import { ApiBearerAuth, ApiConflictResponse, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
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
  @ApiConflictResponse({ description: 'Ya existe un cliente con ese documento' })
  async crear(@Body() dto: CrearClienteDto) {
    await this.validarDocumentoLibre(dto.documento);
    return this.repo.save(this.repo.create(dto));
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Actualiza los datos de un cliente' })
  @ApiOkResponse({ type: Cliente })
  @ApiConflictResponse({ description: 'El documento nuevo ya pertenece a otro cliente' })
  async actualizar(@Param('id', ParseIntPipe) id: number, @Body() dto: ActualizarClienteDto) {
    const cliente = await this.obtener(id);
    // HU-01: antes no se revisaba y la restricción UNIQUE de la base de datos terminaba en un error 500
    if (dto.documento && dto.documento !== cliente.documento) {
      await this.validarDocumentoLibre(dto.documento);
    }
    return this.repo.save(Object.assign(cliente, dto));
  }

  /** El documento (NIT o cédula) identifica al cliente, así que no puede repetirse. */
  private async validarDocumentoLibre(documento: string) {
    if (await this.repo.existsBy({ documento })) {
      throw new ConflictException('Ya existe un cliente con ese documento');
    }
  }
}
