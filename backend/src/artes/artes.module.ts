import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';

import { ArtesService } from './artes.service';
import { ArtesController } from './artes.controller';
import { Arte } from './entities/arte.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
    imports: [
        TypeOrmModule.forFeature([Arte]),
        AuthModule
    ],
    controllers: [ArtesController],
    providers: [ArtesService],
    exports: [ArtesService, TypeOrmModule]
})
export class ArtesModule {}
