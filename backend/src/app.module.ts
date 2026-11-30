import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AuthModule } from './auth/auth.module';
import { ClientesModule } from './clientes/clientes.module';
import { DespachosModule } from './despachos/despachos.module';
import { InventarioModule } from './inventario/inventario.module';
import { PedidosModule } from './pedidos/pedidos.module';
import { ProductosModule } from './productos/productos.module';
import { ReportesModule } from './reportes/reportes.module';
import { UsuariosModule } from './usuarios/usuarios.module';
import { SeedService } from './database/seed.service';

// En desarrollo uso SQLite para no tener que instalar nada;
// en producción la misma API se conecta a PostgreSQL con DATABASE_URL.
const usaPostgres = process.env.DB_TYPE === 'postgres';

@Module({
  imports: [
    TypeOrmModule.forRoot(
      usaPostgres
        ? {
            type: 'postgres',
            url: process.env.DATABASE_URL,
            autoLoadEntities: true,
            synchronize: true,
            ssl: process.env.DB_SSL === 'true' ? { rejectUnauthorized: false } : false,
          }
        : {
            type: 'better-sqlite3',
            database: process.env.DB_SQLITE_FILE ?? 'pedidossur.db',
            autoLoadEntities: true,
            synchronize: true,
          },
    ),
    UsuariosModule,
    AuthModule,
    ProductosModule,
    ClientesModule,
    PedidosModule,
    InventarioModule,
    DespachosModule,
    ReportesModule,
  ],
  providers: [SeedService],
})
export class AppModule {}
