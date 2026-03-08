import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';
import { UserRole } from '../../modules/users/entities/user.entity';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Route uchun talab qilinadigan rollarni olamiz
    const requiredRoles = this.reflector.getAllAndOverride<UserRole[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // Agar @Roles() dekorator yo'q bo'lsa — hamma kira oladi
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    // JWT dan kelgan user ma'lumotini olamiz
    const { user } = context.switchToHttp().getRequest();

    // User roli talab qilinadigan rollar ichida bormi?
    const hasRole = requiredRoles.includes(user?.role);

    if (!hasRole) {
      throw new ForbiddenException(
        `Bu amalni bajarish uchun ruxsat yo'q. Talab qilinadigan rol: ${requiredRoles.join(' yoki ')}`,
      );
    }

    return true;
  }
}