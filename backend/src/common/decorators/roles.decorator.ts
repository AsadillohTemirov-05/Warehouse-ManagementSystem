import { SetMetadata } from '@nestjs/common';
import { UserRole } from '../../modules/users/entities/user.entity';

export const IS_PUBLIC_KEY = 'isPublic';
export const ROLES_KEY = 'roles';

// Token talab qilmaydigan routelar uchun
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);

// Faqat muayyan rollar uchun
// Ishlatilishi: @Roles(UserRole.ADMIN, UserRole.MANAGER)
export const Roles = (...roles: UserRole[]) => SetMetadata(ROLES_KEY, roles);