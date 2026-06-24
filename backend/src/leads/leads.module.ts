import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { LeadsService } from './leads.service';
import { LeadsController } from './leads.controller';
import { Lead } from './entities/lead.entity';
import { Interaccion } from './entities/interaccion.entity';
import { Product } from '../products/entities/product.entity';
import { Project } from '../projects/entities/project.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    TypeOrmModule.forFeature([Lead, Interaccion, Product, Project]),
    AuthModule,
  ],
  controllers: [LeadsController],
  providers: [LeadsService],
  exports: [
    LeadsService,
    TypeOrmModule,
  ]
})
export class LeadsModule {}
