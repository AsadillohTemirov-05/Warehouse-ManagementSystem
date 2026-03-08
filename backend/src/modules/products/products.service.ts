import {
  Injectable,
  NotFoundException,
  ConflictException,
  BadRequestException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, In } from 'typeorm';
import { Product } from './entities/product.entity';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductQueryDto, SortOrder } from './dto/product-query.dto';
import { BulkAction, BulkActionDto } from './dto/bulk-product.dto';

export interface PaginatedResult<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
}

export interface ProductStats {
  total: number;
  active: number;
  inactive: number;
  totalValue: number;
  byCategory: { category: string; count: number }[];
  byUnit: { unit: string; count: number }[];
  lowStockCount: number;
}

@Injectable()
export class ProductsService {
  constructor(
    @InjectRepository(Product)
    private readonly productsRepository: Repository<Product>,
  ) {}

  // ─── CRUD ──────────────────────────────────────────────────────────────────

  async create(createProductDto: CreateProductDto): Promise<Product> {
    const existing = await this.productsRepository.findOne({
      where: { sku: createProductDto.sku },
    });
    if (existing) {
      throw new ConflictException(`SKU "${createProductDto.sku}" allaqachon mavjud`);
    }
    const product = this.productsRepository.create(createProductDto);
    return this.productsRepository.save(product);
  }

  async findOne(id: string): Promise<Product> {
    const product = await this.productsRepository.findOne({
      where: { id },
      relations: ['inventory', 'inventory.warehouse'],
    });
    if (!product) {
      throw new NotFoundException(`Mahsulot topilmadi (id: ${id})`);
    }
    return product;
  }

  async findBySku(sku: string): Promise<Product> {
    const product = await this.productsRepository.findOne({ where: { sku } });
    if (!product) {
      throw new NotFoundException(`Mahsulot topilmadi (SKU: ${sku})`);
    }
    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto): Promise<Product> {
    const product = await this.findOne(id);
    if (updateProductDto.sku && updateProductDto.sku !== product.sku) {
      const existing = await this.productsRepository.findOne({
        where: { sku: updateProductDto.sku },
      });
      if (existing) {
        throw new ConflictException(`SKU "${updateProductDto.sku}" allaqachon mavjud`);
      }
    }
    Object.assign(product, updateProductDto);
    return this.productsRepository.save(product);
  }

  async remove(id: string): Promise<{ message: string }> {
    const product = await this.findOne(id);
    product.isActive = false;
    await this.productsRepository.save(product);
    return { message: `"${product.name}" mahsuloti o'chirildi` };
  }

  // ─── PAGINATION + FILTER + SORT ────────────────────────────────────────────

  async findAll(query: ProductQueryDto): Promise<PaginatedResult<Product>> {
    const {
      page = 1,
      limit = 10,
      search,
      category,
      unit,
      isActive,
      minPrice,
      maxPrice,
      sortBy = 'createdAt',
      sortOrder = SortOrder.DESC,
    } = query;

    const qb = this.productsRepository.createQueryBuilder('product');

    // Search — nom yoki SKU bo'yicha
    if (search) {
      qb.andWhere(
        '(LOWER(product.name) LIKE LOWER(:search) OR LOWER(product.sku) LIKE LOWER(:search))',
        { search: `%${search}%` },
      );
    }

    // Filter — kategoriya
    if (category) {
      qb.andWhere('LOWER(product.category) = LOWER(:category)', { category });
    }

    // Filter — o'lchov birligi
    if (unit) {
      qb.andWhere('product.unit = :unit', { unit });
    }

    // Filter — aktiv/noaktiv
    if (isActive !== undefined) {
      qb.andWhere('product.isActive = :isActive', {
        isActive: isActive === 'true',
      });
    }

    // Filter — narx oralig'i
    if (minPrice !== undefined) {
      qb.andWhere('product.price >= :minPrice', { minPrice });
    }
    if (maxPrice !== undefined) {
      qb.andWhere('product.price <= :maxPrice', { maxPrice });
    }

    // Sort
    qb.orderBy(`product.${sortBy}`, sortOrder);

    // Pagination
    const total = await qb.getCount();
    qb.skip((page - 1) * limit).take(limit);
    const data = await qb.getMany();
    const totalPages = Math.ceil(total / limit);

    return {
      data,
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNext: page < totalPages,
        hasPrev: page > 1,
      },
    };
  }

  // ─── BULK OPERATIONS ───────────────────────────────────────────────────────

  async bulkAction(bulkActionDto: BulkActionDto): Promise<{ message: string; affected: number }> {
    const { ids, action } = bulkActionDto;

    const products = await this.productsRepository.findBy({ id: In(ids) });
    if (products.length === 0) {
      throw new NotFoundException('Mahsulotlar topilmadi');
    }

    switch (action) {
      case BulkAction.ACTIVATE:
        products.forEach((p) => (p.isActive = true));
        await this.productsRepository.save(products);
        return { message: 'Mahsulotlar aktivlashtirildi', affected: products.length };

      case BulkAction.DEACTIVATE:
      case BulkAction.DELETE:
        products.forEach((p) => (p.isActive = false));
        await this.productsRepository.save(products);
        return { message: 'Mahsulotlar o\'chirildi', affected: products.length };

      default:
        throw new BadRequestException('Noto\'g\'ri action');
    }
  }

  // ─── STATISTICS ────────────────────────────────────────────────────────────

  async getStats(): Promise<ProductStats> {
    const total = await this.productsRepository.count();
    const active = await this.productsRepository.count({ where: { isActive: true } });

    // Umumiy narx summasi
    const valueResult = await this.productsRepository
      .createQueryBuilder('product')
      .select('SUM(product.price)', 'totalValue')
      .where('product.isActive = true')
      .getRawOne();

    // Kategoriya bo'yicha statistika
    const byCategory = await this.productsRepository
      .createQueryBuilder('product')
      .select('product.category', 'category')
      .addSelect('COUNT(*)', 'count')
      .where('product.category IS NOT NULL')
      .groupBy('product.category')
      .orderBy('count', 'DESC')
      .getRawMany();

    // O'lchov birligi bo'yicha statistika
    const byUnit = await this.productsRepository
      .createQueryBuilder('product')
      .select('product.unit', 'unit')
      .addSelect('COUNT(*)', 'count')
      .groupBy('product.unit')
      .getRawMany();

    // Kam qolgan mahsulotlar soni
    const lowStockCount = await this.productsRepository
      .createQueryBuilder('product')
      .leftJoin('product.inventory', 'inventory')
      .where('product.isActive = true')
      .andWhere('product.minStockLevel > 0')
      .andWhere(
        '(SELECT COALESCE(SUM(inv.quantity), 0) FROM inventory inv WHERE inv."productId" = product.id) < product."minStockLevel"',
      )
      .getCount();

    return {
      total,
      active,
      inactive: total - active,
      totalValue: parseFloat(valueResult?.totalValue) || 0,
      byCategory: byCategory.map((r) => ({
        category: r.category,
        count: parseInt(r.count),
      })),
      byUnit: byUnit.map((r) => ({
        unit: r.unit,
        count: parseInt(r.count),
      })),
      lowStockCount,
    };
  }



  async exportToCsv(): Promise<string> {
    const products = await this.productsRepository.find({
      order: { createdAt: 'DESC' },
    });

    const headers = ['SKU', 'Nomi', 'Kategoriya', 'Narx', 'O\'lchov', 'Min Zaxira', 'Holat', 'Yaratilgan'];

    const rows = products.map((p) => [
      p.sku,
      p.name,
      p.category || '',
      p.price,
      p.unit,
      p.minStockLevel,
      p.isActive ? 'Aktiv' : 'Noaktiv',
      new Date(p.createdAt).toLocaleDateString('uz-UZ'),
    ]);

    return [headers, ...rows]
      .map((row) => row.map((cell) => `"${cell}"`).join(','))
      .join('\n');
  }

  // ─── HELPERS ───────────────────────────────────────────────────────────────

  async getCategories(): Promise<string[]> {
    const result = await this.productsRepository
      .createQueryBuilder('product')
      .select('DISTINCT product.category', 'category')
      .where('product.category IS NOT NULL')
      .getRawMany();
    return result.map((r) => r.category);
  }

  async getLowStockProducts(): Promise<Product[]> {
    return this.productsRepository
      .createQueryBuilder('product')
      .leftJoinAndSelect('product.inventory', 'inventory')
      .leftJoinAndSelect('inventory.warehouse', 'warehouse')
      .where('product.isActive = true')
      .andWhere('product.minStockLevel > 0')
      .getMany();
  }
}