import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
} from 'typeorm';
import { Inventory } from '../../inventory/entities/inventory.entity';
import { StockMovement } from '../../stock-movements/entities/stock-movement.entity';

export enum ProductUnit {
  PIECE = 'dona',
  KG = 'kg',
  LITER = 'litr',
  METER = 'metr',
  BOX = 'quti',
}

@Entity('products')
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ unique: true })
  sku: string; // Mahsulot unikal kodi (Stock Keeping Unit)

  @Column()
  name: string;

  @Column({ nullable: true })
  description: string;

  @Column({ nullable: true })
  category: string;

  @Column('decimal', { precision: 12, scale: 2, default: 0 })
  price: number;

  @Column({ type: 'enum', enum: ProductUnit, default: ProductUnit.PIECE })
  unit: ProductUnit;

  @Column({ default: 0 })
  minStockLevel: number; // Minimum zaxira miqdori (ogohlantirish uchun)

  @Column({ default: true })
  isActive: boolean;

  @OneToMany(() => Inventory, (inventory) => inventory.product)
  inventory: Inventory[];

  @OneToMany(() => StockMovement, (movement) => movement.product)
  movements: StockMovement[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}