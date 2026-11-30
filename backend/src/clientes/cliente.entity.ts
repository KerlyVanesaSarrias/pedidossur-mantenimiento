import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** Zonas de reparto. Cada ruta de despacho cubre una o varias. */
export const ZONAS = ['Norte', 'Centro', 'Sur', 'Oriente', 'Municipios'] as const;

@Entity('clientes')
export class Cliente {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: '900123456-7', description: 'NIT o cédula' })
  @Column({ unique: true })
  documento: string;

  @ApiProperty({ example: 'Tienda La Esquina' })
  @Column()
  nombre: string;

  @ApiProperty({ example: 'Marta Perdomo' })
  @Column()
  contacto: string;

  @ApiProperty({ example: '3104567890' })
  @Column()
  telefono: string;

  @ApiProperty({ example: 'Cra 5 # 12-30, barrio Quebraditas' })
  @Column()
  direccion: string;

  @ApiProperty({ example: 'Neiva' })
  @Column()
  municipio: string;

  @ApiProperty({ example: 'Norte', enum: ZONAS, description: 'Zona de reparto' })
  @Column({ default: 'Centro' })
  zona: string;
}
