import { Module } from '@nestjs/common';

import { AuthModule } from './../auth/auth.module';
import { ProductsModule } from './../products/products.module';
import { ProjectsModule } from './../projects/projects.module';
import { ArtesModule } from './../artes/artes.module';
import { LeadsModule } from './../leads/leads.module';

import { SeedService } from './seed.service';
import { SeedController } from './seed.controller';

@Module({
  controllers: [SeedController],
  providers: [SeedService],
  imports: [
    ProductsModule,
    ProjectsModule,
    ArtesModule,
    LeadsModule,
    AuthModule,
  ]
})
export class SeedModule {}
