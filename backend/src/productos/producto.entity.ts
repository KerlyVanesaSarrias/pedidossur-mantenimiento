import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity('productos')
export class Producto {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'ARR-500' })
  @Column({ unique: true })
  codigo: string;

  @ApiProperty({ example: 'Arroz Diana 500 g' })
  @Column()
  nombre: string;

  @ApiProperty({ example: 'Abarrotes' })
  @Column()
  categoria: string;

  @ApiProperty({ example: 2600, description: 'Precio de venta en pesos' })
  @Column('int')
  precio: number;

  @ApiProperty({ example: 120, description: 'Unidades disponibles en bodega' })
  @Column('int', { default: 0 })
  stock: number;

  @ApiProperty({ example: 30, description: 'Por debajo de este valor se genera alerta' })
  @Column('int', { default: 10 })
  stockMinimo: number;

  @ApiProperty({ example: true })
  @Column({ default: true })
  activo: boolean;
}
