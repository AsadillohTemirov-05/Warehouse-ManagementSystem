import {
  Injectable,
  UnauthorizedException,
  ConflictException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { UserRole } from '../users/entities/user.entity';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  // Register — yangi foydalanuvchi ro'yxatdan o'tkazish
  async register(registerDto: RegisterDto) {
    // Email band emasligini tekshirish
    const existing = await this.usersService.findByEmail(registerDto.email);
    if (existing) {
      throw new ConflictException('Bu email allaqachon ro\'yxatdan o\'tgan');
    }

    // Birinchi user admin bo'ladi, qolganlar worker
    const allUsers = await this.usersService.findAll();
    const role = allUsers.length === 0 ? UserRole.ADMIN : UserRole.WORKER;

    const user = await this.usersService.create({
      ...registerDto,
      role,
    });

    const token = this.generateToken(user.id, user.email, user.role);

    return {
      message: 'Muvaffaqiyatli ro\'yxatdan o\'tdingiz',
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
      accessToken: token,
    };
  }

  // Login
  async login(loginDto: LoginDto) {
    // Emailni tekshirish (parol bilan birga)
    const user = await this.usersService.findByEmail(loginDto.email);
    if (!user) {
      throw new UnauthorizedException('Email yoki parol noto\'g\'ri');
    }

    // User aktiv emasligini tekshirish
    if (!user.isActive) {
      throw new UnauthorizedException('Sizning hisobingiz bloklangan');
    }

    // Parolni tekshirish
    const isPasswordValid = await bcrypt.compare(loginDto.password, user.password);
    if (!isPasswordValid) {
      throw new UnauthorizedException('Email yoki parol noto\'g\'ri');
    }

    const token = this.generateToken(user.id, user.email, user.role);

    return {
      message: 'Muvaffaqiyatli kirdingiz',
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
      },
      accessToken: token,
    };
  }

  // Profil — hozirgi user ma'lumotlari
  async getProfile(userId: string) {
    const user = await this.usersService.findOne(userId);
    return {
      id: user.id,
      fullName: user.fullName,
      email: user.email,
      role: user.role,
      isActive: user.isActive,
      createdAt: user.createdAt,
    };
  }

  // JWT token generatsiya qilish
  private generateToken(userId: string, email: string, role: string): string {
    const payload = {
      sub: userId,
      email,
      role,
    };
    return this.jwtService.sign(payload);
  }
}