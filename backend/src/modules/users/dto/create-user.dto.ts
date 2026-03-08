import { IsEmail, IsEnum, IsNotEmpty, IsOptional, IsString, MinLength } from 'class-validator';
import { UserRole } from '../entities/user.entity';

export class CreateUserDto {
  @IsNotEmpty({ message: 'Ism familiya kiritilishi shart' })
  @IsString()
  fullName: string;

  @IsEmail({}, { message: 'Email noto\'g\'ri formatda' })
  email: string;

  @IsNotEmpty()
  @MinLength(6, { message: 'Parol kamida 6 ta belgi bo\'lishi kerak' })
  password: string;

  @IsOptional()
  @IsEnum(UserRole, { message: 'Rol noto\'g\'ri. admin | manager | worker' })
  role?: UserRole;
}