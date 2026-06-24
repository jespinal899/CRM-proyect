import { 
    BadRequestException, 
    Injectable, 
    InternalServerErrorException, 
    Logger, 
    NotFoundException 
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { validate as isUUID } from 'uuid';

import { Project } from './entities/project.entity';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { User } from '../auth/entities/user.entity';

@Injectable()
export class ProjectsService {
    private readonly logger = new Logger('ProjectsService');

    constructor(
        @InjectRepository(Project)
        private readonly projectRepository: Repository<Project>
    ) {}

    async create(createProjectDto: CreateProjectDto, user: User) {
        try {
            // Si no se especifica unidadesDisponibles, igualar al total
            const unidadesDisponibles = createProjectDto.unidadesDisponibles ?? createProjectDto.unidadesTotal;

            const project = this.projectRepository.create({
                ...createProjectDto,
                unidadesDisponibles,
                user
            });

            await this.projectRepository.save(project);
            return project;
        } catch (error) {
            this.handleDBExceptions(error);
        }
    }

    async findAll() {
        return await this.projectRepository.find({
            order: {
                nombre: 'ASC'
            }
        });
    }

    async findOne(id: string) {
        let project: Project;

        if (isUUID(id)) {
            project = await this.projectRepository.findOneBy({ id });
        } else {
            // Buscar por nombre si no es un UUID
            project = await this.projectRepository.findOneBy({ nombre: id });
        }

        if (!project) {
            throw new NotFoundException(`Project with term or id: "${id}" not found`);
        }

        return project;
    }

    async update(id: string, updateProjectDto: UpdateProjectDto, user: User) {
        const project = await this.projectRepository.preload({
            id,
            ...updateProjectDto
        });

        if (!project) {
            throw new NotFoundException(`Project with id: "${id}" not found`);
        }

        try {
            project.user = user;
            await this.projectRepository.save(project);
            return project;
        } catch (error) {
            this.handleDBExceptions(error);
        }
    }

    async remove(id: string) {
        const project = await this.findOne(id);
        await this.projectRepository.remove(project);
        return { deleted: true };
    }

    async deleteAllProjects() {
        const query = this.projectRepository.createQueryBuilder('project');
        try {
            return await query.delete().where({}).execute();
        } catch (error) {
            this.handleDBExceptions(error);
        }
    }

    private handleDBExceptions(error: any) {
        if (error.code === '23505') {
            throw new BadRequestException(error.detail);
        }
        this.logger.error(error);
        throw new InternalServerErrorException('Unexpected error, check server logs');
    }
}
