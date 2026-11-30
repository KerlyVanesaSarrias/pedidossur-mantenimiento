import { ConflictException, Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { ActualizarProductoDto, CrearProductoDto } from './producto.dto';
import { Producto } from './producto.entity';

@Injectable()
export class ProductosService {
  constructor(@InjectRepository(Producto) private readonly repo: Repository<Producto>) {}

  listar(buscar?: string) {
    const where = buscar
      ? [{ nombre: Like(`%${buscar}%`) }, { codigo: Like(`%${buscar}%`) }, { categoria: Like(`%${buscar}%`) }]
      : {};
    return this.repo.find({ where, order: { nombre: 'ASC' } });
  }

  async obtener(id: number) {
    const producto = await this.repo.findOneBy({ id });
    if (!producto) throw new NotFoundException(`No existe el producto ${id}`);
    return producto;
  }

  async crear(dto: CrearProductoDto) {
    if (await this.repo.existsBy({ codigo: dto.codigo })) {
      throw new ConflictException(`Ya hay un producto con el código ${dto.codigo}`);
    }
    return this.repo.save(this.repo.create(dto));
  }

  async actualizar(id: number, dto: ActualizarProductoDto) {
    const producto = await this.obtener(id);
    return this.repo.save(Object.assign(producto, dto));
  }

  /** No borro el registro porque puede estar en pedidos viejos; solo lo desactivo. */
  async desactivar(id: number) {
    const producto = await this.obtener(id);
    producto.activo = false;
    return this.repo.save(producto);
  }
}
