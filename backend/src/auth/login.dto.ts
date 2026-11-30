import { ApiProperty } from '@nestjs/swagger';
import { IsEmail, IsString, MinLength } from 'class-validator';

export class LoginDto {
  @ApiProperty({ example: 'gerente@pedidossur.co' })
  @IsEmail({}, { message: 'El correo no es válido' })
  correo: string;

  @ApiProperty({ example: 'Sur2026*' })
  @IsString()
  @MinLength(6, { message: 'La contraseña tiene mínimo 6 caracteres' })
  clave: string;
}
