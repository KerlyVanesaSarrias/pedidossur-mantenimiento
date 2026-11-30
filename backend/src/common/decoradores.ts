import { SetMetadata } from '@nestjs/common';
import { Rol } from './rol.enum';

export const ROLES_KEY = 'roles';
export const PUBLICO_KEY = 'publico';

/** Indica qué roles pueden usar un endpoint. Sin el decorador basta con estar autenticado. */
export const Roles = (...roles: Rol[]) => SetMetadata(ROLES_KEY, roles);

/** Marca un endpoint como público (no pide token). */
export const Publico = () => SetMetadata(PUBLICO_KEY, true);
