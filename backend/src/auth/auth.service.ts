import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Repository } from 'typeorm';
import { Usuario } from '../usuarios/usuario.entity';
import { LoginDto } from './login.dto';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Usuario) private readonly usuarios: Repository<Usuario>,
    private readonly jwt: JwtService,
  ) {}

  async login({ correo, clave }: LoginDto) {
    const usuario = await this.usuarios.findOne({
      where: { correo: correo.toLowerCase() },
      select: ['id', 'nombre', 'correo', 'clave', 'rol', 'zonas'],
    });
    if (!usuario || !(await bcrypt.compare(clave, usuario.clave))) {
      throw new UnauthorizedException('Correo o contraseña incorrectos');
    }
    const token = await this.jwt.signAsync({ sub: usuario.id, nombre: usuario.nombre, rol: usuario.rol });
    const zonas = usuario.zonas ? usuario.zonas.split(',') : [];
    return {
      token,
      usuario: { id: usuario.id, nombre: usuario.nombre, correo: usuario.correo, rol: usuario.rol, zonas },
    };
  }
}
