import { ApiProperty, ApiPropertyOptional, PartialType } from '@nestjs/swagger';
import { IsBoolean, IsInt, IsNotEmpty, IsOptional, IsString, Min } from 'class-validator';

export class CrearProductoDto {
  @ApiProperty({ example: 'ACE-1000' })
  @IsString()
  @IsNotEmpty()
  codigo: string;

  @ApiProperty({ example: 'Aceite Premier 1000 ml' })
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @ApiProperty({ example: 'Abarrotes' })
  @IsString()
  @IsNotEmpty()
  categoria: string;

  @ApiProperty({ example: 11900 })
  @IsInt()
  @Min(0)
  precio: number;

  @ApiProperty({ example: 40 })
  @IsInt()
  @Min(0)
  stock: number;

  @ApiPropertyOptional({ example: 10 })
  @IsOptional()
  @IsInt()
  @Min(0)
  stockMinimo?: number;

  @ApiPropertyOptional({ example: true })
  @IsOptional()
  @IsBoolean()
  activo?: boolean;
}

/** Para editar, todos los campos son opcionales. */
export class ActualizarProductoDto extends PartialType(CrearProductoDto) {}
