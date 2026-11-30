import { ApiProperty, PartialType } from '@nestjs/swagger';
import { IsIn, IsNotEmpty, IsString, Matches, ValidateBy } from 'class-validator';
import { esDocumentoValido, MENSAJE_DOCUMENTO } from '../common/documento';
import { ZONAS } from './cliente.entity';

export class CrearClienteDto {
  @ApiProperty({ example: '900123456-8', description: 'Cédula (5 a 10 dígitos) o NIT con dígito de verificación' })
  @ValidateBy({ name: 'esDocumento', validator: { validate: esDocumentoValido } }, { message: MENSAJE_DOCUMENTO })
  documento: string;

  @ApiProperty({ example: 'Minimercado El Vecino' })
  @IsString()
  @IsNotEmpty()
  nombre: string;

  @ApiProperty({ example: 'Jorge Cabrera' })
  @IsString()
  @IsNotEmpty()
  contacto: string;

  @ApiProperty({ example: '3157778899' })
  @Matches(/^\d{7,10}$/, { message: 'El teléfono debe tener entre 7 y 10 dígitos' })
  telefono: string;

  @ApiProperty({ example: 'Calle 8 # 4-15' })
  @IsString()
  @IsNotEmpty()
  direccion: string;

  @ApiProperty({ example: 'Neiva' })
  @IsString()
  @IsNotEmpty()
  municipio: string;

  @ApiProperty({ example: 'Norte', enum: ZONAS })
  @IsIn(ZONAS, { message: `La zona debe ser una de: ${ZONAS.join(', ')}` })
  zona: string;
}

export class ActualizarClienteDto extends PartialType(CrearClienteDto) {}
