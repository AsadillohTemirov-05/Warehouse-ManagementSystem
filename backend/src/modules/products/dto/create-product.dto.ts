import {
  IsEnum,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { ProductUnit } from '../entities/product.entity';

export class CreateProductDto {
  @IsNotEmpty({ message: 'SKU kiritilishi shart' })
  @IsString()
  sku: string;

  @IsNotEmpty({ message: 'Mahsulot nomi kiritilishi shart' })
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  category?: string;

  @IsOptional()
  @Type(() => Number)
  @IsNumber({}, { message: 'Narx son bo\'lishi kerak' })
  @Min(0, { message: 'Narx manfiy bo\'lishi mumkin emas' })
  price?: number;

  @IsOptional()
  @IsEnum(ProductUnit, { message: 'O\'lchov birligi noto\'g\'ri' })
  unit?: ProductUnit;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  minStockLevel?: number;
}