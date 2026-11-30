import { CanActivate, ExecutionContext, ForbiddenException, Injectable, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { PUBLICO_KEY, ROLES_KEY } from '../common/decoradores';
import { Rol } from '../common/rol.enum';

/**
 * Guard global: revisa el token JWT del encabezado Authorization
 * y, si el endpoint tiene @Roles(...), que el rol del usuario esté permitido.
 */
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwt: JwtService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const destinos = [context.getHandler(), context.getClass()];
    if (this.reflector.getAllAndOverride<boolean>(PUBLICO_KEY, destinos)) return true;

    const req = context.switchToHttp().getRequest();
    const [tipo, token] = (req.headers.authorization ?? '').split(' ');
    if (tipo !== 'Bearer' || !token) throw new UnauthorizedException('Falta el token de acceso');

    try {
      req.usuario = await this.jwt.verifyAsync(token);
    } catch {
      throw new UnauthorizedException('El token no es válido o ya venció');
    }

    const roles = this.reflector.getAllAndOverride<Rol[]>(ROLES_KEY, destinos);
    if (roles?.length && !roles.includes(req.usuario.rol)) {
      throw new ForbiddenException('Tu rol no tiene permiso para esta acción');
    }
    return true;
  }
}
