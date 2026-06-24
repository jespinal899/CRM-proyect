import { 
    BadRequestException, 
    Injectable, 
    InternalServerErrorException, 
    Logger, 
    NotFoundException 
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Arte } from './entities/arte.entity';
import { CreateArteDto } from './dto/create-arte.dto';
import { UpdateArteDto } from './dto/update-arte.dto';
import { User } from '../auth/entities/user.entity';

@Injectable()
export class ArtesService {
    private readonly logger = new Logger('ArtesService');

    constructor(
        @InjectRepository(Arte)
        private readonly arteRepository: Repository<Arte>
    ) {}

    async create(createArteDto: CreateArteDto, user: User) {
        try {
            // Si subidoPor no viene, le asignamos el fullName del usuario actual
            const subidoPor = createArteDto.subidoPor || user.fullName;

            const arte = this.arteRepository.create({
                ...createArteDto,
                subidoPor,
                user
            });

            await this.arteRepository.save(arte);
            return arte;
        } catch (error) {
            this.handleDBExceptions(error);
        }
    }

    async findAll() {
        return await this.arteRepository.find({
            order: {
                fechaSubida: 'DESC'
            }
        });
    }

    async findOne(id: string) {
        const arte = await this.arteRepository.findOneBy({ id });

        if (!arte) {
            throw new NotFoundException(`Arte with id: "${id}" not found`);
        }

        return arte;
    }

    async update(id: string, updateArteDto: UpdateArteDto, user: User) {
        const arte = await this.arteRepository.preload({
            id,
            ...updateArteDto
        });

        if (!arte) {
            throw new NotFoundException(`Arte with id: "${id}" not found`);
        }

        try {
            arte.user = user;
            await this.arteRepository.save(arte);
            return arte;
        } catch (error) {
            this.handleDBExceptions(error);
        }
    }

    async remove(id: string) {
        const arte = await this.findOne(id);
        await this.arteRepository.remove(arte);
        return { deleted: true };
    }

    async deleteAllArtes() {
        const query = this.arteRepository.createQueryBuilder('arte');
        try {
            return await query.delete().where({}).execute();
        } catch (error) {
            this.handleDBExceptions(error);
        }
    }

    private handleDBExceptions(error: any) {
        this.logger.error(error);
        throw new InternalServerErrorException('Unexpected error, check server logs');
    }
}
