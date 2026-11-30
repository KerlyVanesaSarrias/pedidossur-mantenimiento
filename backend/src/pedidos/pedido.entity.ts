import { ApiProperty } from '@nestjs/swagger';
import {
  AfterLoad,
  Column,
  CreateDateColumn,
  Entity,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
  UpdateDateColumn,
} from 'typeorm';
import { Cliente } from '../clientes/cliente.entity';
import { Ruta } from '../despachos/ruta.entity';
import { Producto } from '../productos/producto.entity';

export enum EstadoPedido {
  PENDIENTE = 'PENDIENTE',
  ALISTADO = 'ALISTADO',
  DESPACHADO = 'DESPACHADO',
  ENTREGADO = 'ENTREGADO',
  CANCELADO = 'CANCELADO',
}

@Entity('pedidos')
export class Pedido {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ type: () => Cliente })
  @ManyToOne(() => Cliente, { eager: true, nullable: false })
  cliente: Cliente;

  @ApiProperty({ example: 'Carlos Méndez', description: 'Vendedor que registró el pedido' })
  @Column()
  vendedor: string;

  @ApiProperty({ enum: EstadoPedido, example: EstadoPedido.PENDIENTE })
  @Column({ type: 'simple-enum', enum: EstadoPedido, default: EstadoPedido.PENDIENTE })
  estado: EstadoPedido;

  @ApiProperty({ example: 'Entregar antes de las 10 a. m.', required: false })
  @Column({ nullable: true })
  observaciones?: string;

  @ApiProperty({ example: '2026-11-29', required: false, description: 'Fecha de entrega acordada' })
  @Column({ nullable: true })
  fechaEntrega?: string;

  @ApiProperty({ example: 45800 })
  @Column('int')
  total: number;

  @ApiProperty({ type: () => Ruta, required: false, description: 'Ruta de despacho asignada' })
  @ManyToOne(() => Ruta, { eager: true, nullable: true })
  ruta?: Ruta | null;

  @ApiProperty()
  @CreateDateColumn()
  fecha: Date;

  @ApiProperty({ description: 'Última modificación (cambio de estado o asignación de ruta)' })
  @UpdateDateColumn()
  actualizado: Date;

  @ApiProperty({ type: () => [DetallePedido] })
  @OneToMany(() => DetallePedido, (d) => d.pedido, { cascade: true, eager: true })
  detalles: DetallePedido[];

  @ApiProperty({ type: () => [EventoPedido], description: 'Historial de cambios del pedido' })
  @OneToMany(() => EventoPedido, (e) => e.pedido, { cascade: true, eager: true })
  eventos: EventoPedido[];

  // TypeORM no ordena las relaciones cargadas, así que el historial se ordena aquí
  @AfterLoad()
  ordenarEventos() {
    this.eventos?.sort((a, b) => +new Date(a.fecha) - +new Date(b.fecha) || a.id - b.id);
  }
}

@Entity('detalle_pedido')
export class DetallePedido {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Pedido, (p) => p.detalles, { onDelete: 'CASCADE' })
  pedido: Pedido;

  @ApiProperty({ type: () => Producto })
  @ManyToOne(() => Producto, { eager: true, nullable: false })
  producto: Producto;

  @ApiProperty({ example: 6 })
  @Column('int')
  cantidad: number;

  // Guardo el precio del momento: si mañana cambia el precio, el pedido viejo no se altera
  @ApiProperty({ example: 2600 })
  @Column('int')
  precioUnitario: number;

  @ApiProperty({ example: 15600 })
  @Column('int')
  subtotal: number;
}

/** Cada cambio del pedido queda registrado: así se arma la línea de tiempo del detalle. */
@Entity('eventos_pedido')
export class EventoPedido {
  @ApiProperty()
  @PrimaryGeneratedColumn()
  id: number;

  @ManyToOne(() => Pedido, (p) => p.eventos, { onDelete: 'CASCADE' })
  pedido: Pedido;

  @ApiProperty({ enum: EstadoPedido })
  @Column({ type: 'simple-enum', enum: EstadoPedido })
  estado: EstadoPedido;

  @ApiProperty({ example: 'Pedido creado' })
  @Column()
  descripcion: string;

  @ApiProperty({ example: 'Carlos Méndez' })
  @Column()
  usuario: string;

  @ApiProperty()
  @CreateDateColumn()
  fecha: Date;
}
