import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';

import { User } from './modules/users/entities/user.entity';
import { Product } from './modules/products/entities/product.entity';
import { Warehouse } from './modules/warehouses/entities/warehouse.entity';
import { Inventory } from './modules/inventory/entities/inventory.entity';
import { StockMovement } from './modules/stock-movements/entities/stock-movement.entity';
import { Supplier } from './modules/suppliers/entities/supplier.entity';

import { AuthModule } from './modules/auth/auth.module';
import { UsersModule } from './modules/users/users.module';
import { ProductsModule } from './modules/products/products.module';
import { WarehousesModule } from './modules/warehouses/warehouses.module';
import { InventoryModule } from './modules/inventory/inventory.module';
import { StockMovementsModule } from './modules/stock-movements/stock-movements.module';
import { SuppliersModule } from './modules/suppliers/suppliers.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),

    TypeOrmModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        type: 'postgres',
        host: config.get<string>('DB_HOST', 'localhost'),
        port: config.get<number>('DB_PORT', 5432),
        username: config.get<string>('DB_USER', 'postgres'),
        password: config.get<string>('DB_PASS', '200405'),
        database: config.get<string>('DB_NAME', 'WarehouseDb'),
        entities: [User, Product, Warehouse, Inventory, StockMovement, Supplier],
        synchronize: config.get<string>('NODE_ENV') !== 'production',
        logging: config.get<string>('NODE_ENV') === 'development',
        retryAttempts: 5,
        retryDelay: 3000,
      }),
    }),

    AuthModule,
    UsersModule,
    ProductsModule,
    WarehousesModule,
    InventoryModule,
    StockMovementsModule,
    SuppliersModule,
  ],
})
export class AppModule {}