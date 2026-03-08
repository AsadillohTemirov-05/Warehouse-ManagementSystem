import { IsBoolean, IsEmail, IsEnum, IsOptional, IsString, MinLength } from 'class-validator';
import { UserRole } from '../entities/user.entity';

export class UpdateUserDto {
  @IsOptional()
  @IsString()
  fullName?: string;

  @IsOptional()
  @IsEmail({}, { message: 'Email noto\'g\'ri formatda' })
  email?: string;

  @IsOptional()
  @MinLength(6, { message: 'Parol kamida 6 ta belgi bo\'lishi kerak' })
  password?: string;

  @IsOptional()
  @IsEnum(UserRole, { message: 'Rol noto\'g\'ri. admin | manager | worker' })
  role?: UserRole;

  @IsOptional()
  @IsBoolean()
  isActive?: boolean;
}