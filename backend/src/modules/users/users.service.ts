import {
  Injectable,
  NotFoundException,
  ConflictException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import * as bcrypt from 'bcrypt';
import { User } from './entities/user.entity';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';

@Injectable()
export class UsersService {
  constructor(
    @InjectRepository(User)
    private readonly usersRepository: Repository<User>,
  ) {}

  // Yangi user yaratish
  async create(createUserDto: CreateUserDto): Promise<User> {
    // Email band emasligini tekshirish
    const existing = await this.usersRepository.findOne({
      where: { email: createUserDto.email },
    });
    if (existing) {
      throw new ConflictException('Bu email allaqachon ro\'yxatdan o\'tgan');
    }

    // Parolni hash qilish
    const hashedPassword = await bcrypt.hash(createUserDto.password, 10);

    const user = this.usersRepository.create({
      ...createUserDto,
      password: hashedPassword,
    });

    return this.usersRepository.save(user);
  }

  // Barcha userlarni olish
  async findAll(): Promise<User[]> {
    return this.usersRepository.find({
      order: { createdAt: 'DESC' },
    });
  }

  // ID bo'yicha user olish
  async findOne(id: string): Promise<User> {
    const user = await this.usersRepository.findOne({ where: { id } });
    if (!user) {
      throw new NotFoundException(`User topilmadi (id: ${id})`);
    }
    return user;
  }

  // Email bo'yicha user olish (auth uchun, parol bilan)
  async findByEmail(email: string): Promise<User | null> {
    return this.usersRepository
      .createQueryBuilder('user')
      .addSelect('user.password') // select:false bo'lgani uchun qo'shimcha qo'shamiz
      .where('user.email = :email', { email })
      .getOne();
  }

  // Userni yangilash
  async update(id: string, updateUserDto: UpdateUserDto): Promise<User> {
    const user = await this.findOne(id);

    // Agar yangi parol kelsa, hashlaymiz
    if (updateUserDto.password) {
      updateUserDto.password = await bcrypt.hash(updateUserDto.password, 10);
    }

    // Agar yangi email kelsa, band emasligini tekshiramiz
    if (updateUserDto.email && updateUserDto.email !== user.email) {
      const existing = await this.usersRepository.findOne({
        where: { email: updateUserDto.email },
      });
      if (existing) {
        throw new ConflictException('Bu email allaqachon band');
      }
    }

    Object.assign(user, updateUserDto);
    return this.usersRepository.save(user);
  }

  // Userni o'chirish (soft delete — isActive: false)
  async remove(id: string): Promise<{ message: string }> {
    const user = await this.findOne(id);
    user.isActive = false;
    await this.usersRepository.save(user);
    return { message: `${user.fullName} o'chirildi` };
  }

  // Userni butunlay o'chirish (hard delete)
  async hardRemove(id: string): Promise<{ message: string }> {
    const user = await this.findOne(id);
    await this.usersRepository.remove(user);
    return { message: `${user.fullName} bazadan o'chirildi` };
  }
}