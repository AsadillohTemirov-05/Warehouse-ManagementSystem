import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  CreateDateColumn,
  UpdateDateColumn,
  OneToMany,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { User } from '../../users/entities/user.entity';
import { Inventory } from '../../inventory/entities/inventory.entity';
import { StockMovement } from '../../stock-movements/entities/stock-movement.entity';

@Entity('warehouses')
export class Warehouse {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string; // "Toshkent ombori", "Samarqand ombori"

  @Column({ nullable: true })
  address: string;

  @Column({ nullable: true })
  description: string;

  @Column({ default: true })
  isActive: boolean;

  // Ombor mas'ul xodimi
  @ManyToOne(() => User, { nullable: true, eager: false })
  @JoinColumn({ name: 'managerId' })
  manager: User;

  @Column({ nullable: true })
  managerId: string;

  @OneToMany(() => Inventory, (inventory) => inventory.warehouse)
  inventory: Inventory[];

  @OneToMany(() => StockMovement, (movement) => movement.fromWarehouse)
  outgoingMovements: StockMovement[];

  @OneToMany(() => StockMovement, (movement) => movement.toWarehouse)
  incomingMovements: StockMovement[];

  @CreateDateColumn()
  createdAt: Date;

  @UpdateDateColumn()
  updatedAt: Date;
}