import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Product } from '../../products/entities/product.entity';
import { Warehouse } from '../../warehouses/entities/warehouse.entity';
import { User } from '../../users/entities/user.entity';
import { Supplier } from '../../suppliers/entities/supplier.entity';

export enum MovementType {
  IN = 'IN',               // Kirim (supplierdan)
  OUT = 'OUT',             // Chiqim (sotish/sarflash)
  TRANSFER = 'TRANSFER',   // Ombordan omborgа o'tkazma
  ADJUSTMENT = 'ADJUSTMENT', // Inventarizatsiya tuzatish
}

@Entity('stock_movements')
export class StockMovement {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'enum', enum: MovementType })
  type: MovementType;

  // Mahsulot
  @ManyToOne(() => Product, (product) => product.movements, { eager: true })
  @JoinColumn({ name: 'productId' })
  product: Product;

  @Column()
  productId: string;

  // Qayerdan (OUT va TRANSFER uchun)
  @ManyToOne(() => Warehouse, (w) => w.outgoingMovements, { nullable: true, eager: true })
  @JoinColumn({ name: 'fromWarehouseId' })
  fromWarehouse: Warehouse;

  @Column({ nullable: true })
  fromWarehouseId: string;

  // Qayerga (IN va TRANSFER uchun)
  @ManyToOne(() => Warehouse, (w) => w.incomingMovements, { nullable: true, eager: true })
  @JoinColumn({ name: 'toWarehouseId' })
  toWarehouse: Warehouse;

  @Column({ nullable: true })
  toWarehouseId: string;

  // Miqdor
  @Column({ type: 'int' })
  quantity: number;

  // Narx (kirim narxi)
  @Column('decimal', { precision: 12, scale: 2, nullable: true })
  unitPrice: number;

  // Ta'minotchi (faqat IN uchun)
  @ManyToOne(() => Supplier, (s) => s.movements, { nullable: true, eager: true })
  @JoinColumn({ name: 'supplierId' })
  supplier: Supplier;

  @Column({ nullable: true })
  supplierId: string;

  // Kim amalga oshirdi
  @ManyToOne(() => User, (u) => u.movements, { eager: true })
  @JoinColumn({ name: 'createdById' })
  createdBy: User;

  @Column()
  createdById: string;

  @Column({ nullable: true })
  note: string; // Izoh

  @Column({ nullable: true })
  referenceNumber: string; // Hujjat raqami (nakładnoy, invoice...)

  @CreateDateColumn()
  createdAt: Date;
}