import { ApiProperty } from '@nestjs/swagger';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

/** Ruta de reparto: un camión con su conductor que cubre unas zonas. */
@Entity('rutas')
export class Ruta {
  @ApiProperty({ example: 1 })
  @PrimaryGeneratedColumn()
  id: number;

  @ApiProperty({ example: 'Ruta Norte' })
  @Column()
  nombre: string;

  @ApiProperty({ example: 'Norte, Oriente', description: 'Zonas que cubre la ruta' })
  @Column()
  zonas: string;

  @ApiProperty({ example: 'NHU-123' })
  @Column()
  placa: string;

  @ApiProperty({ example: 'Jorge Trujillo' })
  @Column()
  conductor: string;
}
