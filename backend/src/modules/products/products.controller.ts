import {
  Controller, Get, Post, Patch, Delete,
  Param, Body, Query, UseGuards, Res,
} from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductQueryDto } from './dto/product-query.dto';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { RolesGuard } from '../../common/guards/roles.guard';
import { Roles } from '../../common/decorators/roles.decorator';
import { UserRole } from '../users/entities/user.entity';
import { BulkActionDto } from './dto/bulk-product.dto';
import type { Response } from 'express';

@UseGuards(JwtAuthGuard, RolesGuard)
@Controller('products')
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  // ─── CRUD ────────────────────────────────────────────────────────────────

  // POST /api/v1/products
  @Post()
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  // GET /api/v1/products?page=1&limit=10&search=stul&category=mebel&sortBy=price&sortOrder=ASC
  @Get()
  findAll(@Query() query: ProductQueryDto) {
    return this.productsService.findAll(query);
  }

  // GET /api/v1/products/:id
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.findOne(id);
  }

  // PATCH /api/v1/products/:id
  @Patch(':id')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productsService.update(id, updateProductDto);
  }

  // DELETE /api/v1/products/:id
  @Delete(':id')
  @Roles(UserRole.ADMIN)
  remove(@Param('id') id: string) {
    return this.productsService.remove(id);
  }

  // ─── ADVANCED ────────────────────────────────────────────────────────────

  // GET /api/v1/products/meta/categories
  @Get('meta/categories')
  getCategories() {
    return this.productsService.getCategories();
  }

  // GET /api/v1/products/meta/stats
  @Get('meta/stats')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  getStats() {
    return this.productsService.getStats();
  }

  // GET /api/v1/products/meta/low-stock
  @Get('meta/low-stock')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  getLowStock() {
    return this.productsService.getLowStockProducts();
  }

  // GET /api/v1/products/sku/:sku
  @Get('sku/:sku')
  findBySku(@Param('sku') sku: string) {
    return this.productsService.findBySku(sku);
  }

  // ─── BULK ────────────────────────────────────────────────────────────────

  // POST /api/v1/products/bulk
  // Body: { ids: ['id1', 'id2'], action: 'activate' | 'deactivate' | 'delete' }
  @Post('bulk')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  bulkAction(@Body() bulkActionDto: BulkActionDto) {
    return this.productsService.bulkAction(bulkActionDto);
  }

  // ─── EXPORT ──────────────────────────────────────────────────────────────

  // GET /api/v1/products/export/csv
  @Get('export/csv')
  @Roles(UserRole.ADMIN, UserRole.MANAGER)
  async exportCsv(@Res() res: Response) {
    const csv = await this.productsService.exportToCsv();
    const filename = `products-${new Date().toISOString().split('T')[0]}.csv`;

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send('\uFEFF' + csv); // BOM — Excel UTF-8 ni to'g'ri o'qishi uchun
  }
}