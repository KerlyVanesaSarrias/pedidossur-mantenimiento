import { ApiProperty } from '@nestjs/swagger';
import { Column, CreateDateColumn, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { Producto } from '../productos/producto.entity';

export enum TipoMovimiento {
  ENTRADA = 'ENTRADA',
  SALIDA = 'SALIDA',
}

/** Registro de cada entrada o salida de bodega (compras, pedidos, ajustes, devoluciones). */
@Entity('movimientos_inventario')
export class MovimientoInventario {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ type: () => Producto })
  @ManyToOne(() => Producto, { eager: true, nullable: false })
  producto: Producto;

  @ApiProperty({ enum: TipoMovimiento, example: TipoMovimiento.ENTRADA })
  @Column({ type: 'simple-enum', enum: TipoMovimiento })
  tipo: TipoMovimiento;

  @ApiProperty({ example: 50 })
  @Column('int')
  cantidad: number;

  @ApiProperty({ example: 'Compra a proveedor' })
  @Column()
  motivo: string;

  @ApiProperty({ example: 'Wilson Trujillo' })
  @Column()
  usuario: string;

  @ApiProperty()
  @CreateDateColumn()
  fecha: Date;
}
