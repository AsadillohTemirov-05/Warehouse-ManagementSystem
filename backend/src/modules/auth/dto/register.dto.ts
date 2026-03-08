import { IsEmail, IsNotEmpty, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @IsNotEmpty({ message: 'Ism familiya kiritilishi shart' })
  @IsString()
  fullName: string;

  @IsEmail({}, { message: 'Email noto\'g\'ri formatda' })
  email: string;

  @IsNotEmpty()
  @MinLength(6, { message: 'Parol kamida 6 ta belgi bo\'lishi kerak' })
  password: string;
}