import { 
    BadRequestException, 
    ForbiddenException,
    Injectable, 
    InternalServerErrorException, 
    Logger, 
    NotFoundException 
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import { Lead } from './entities/lead.entity';
import { Interaccion } from './entities/interaccion.entity';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { CreateInteraccionDto } from './dto/create-interaccion.dto';
import { User } from '../auth/entities/user.entity';
import { Product } from '../products/entities/product.entity';
import { Project } from '../projects/entities/project.entity';

@Injectable()
export class LeadsService {
    private readonly logger = new Logger('LeadsService');

    constructor(
        @InjectRepository(Lead)
        private readonly leadRepository: Repository<Lead>,

        @InjectRepository(Interaccion)
        private readonly interaccionRepository: Repository<Interaccion>,

        @InjectRepository(Product)
        private readonly productRepository: Repository<Product>,

        @InjectRepository(Project)
        private readonly projectRepository: Repository<Project>
    ) {}

    private async handlePropertyStatusTransition(
        oldPropiedad: string | undefined, 
        oldEstado: string, 
        newPropiedad: string | undefined, 
        newEstado: string
    ) {
        // Case 1: The lead was and is Closed, but the property of interest changed.
        if (oldEstado === 'Cerrado' && newEstado === 'Cerrado' && oldPropiedad !== newPropiedad) {
            if (oldPropiedad) await this.updatePropertyStatus(oldPropiedad, 'Disponible');
            if (newPropiedad) await this.updatePropertyStatus(newPropiedad, 'Vendido');
        }
        // Case 2: The lead transitioned to Closed (Won sale).
        else if (oldEstado !== 'Cerrado' && newEstado === 'Cerrado') {
            if (newPropiedad) await this.updatePropertyStatus(newPropiedad, 'Vendido');
        }
        // Case 3: The lead transitioned OUT of Closed (e.g. back to Seguimiento, or to Perdido).
        else if (oldEstado === 'Cerrado' && newEstado !== 'Cerrado') {
            const propToRelease = newPropiedad || oldPropiedad;
            if (propToRelease) await this.updatePropertyStatus(propToRelease, 'Disponible');
        }
    }

    private async updatePropertyStatus(propTitle: string, status: 'Disponible' | 'Reservado' | 'Vendido') {
        const product = await this.productRepository.findOne({
            where: { title: propTitle },
            relations: { project: true }
        });
        if (!product) return;

        product.estado = status;
        
        if (product.description && product.description.startsWith('{')) {
            try {
                const meta = JSON.parse(product.description);
                meta.estado = status;
                product.description = JSON.stringify(meta);
            } catch (e) {
                // Ignore parsing errors
            }
        }
        
        await this.productRepository.save(product);

        if (product.project) {
            const project = await this.projectRepository.findOne({
                where: { id: product.project.id },
                relations: { properties: true }
            });
            if (project) {
                const soldOrReservedCount = project.properties.filter(p => p.estado === 'Vendido' || p.estado === 'Reservado').length;
                project.unidadesDisponibles = Math.max(0, project.unidadesTotal - soldOrReservedCount);
                await this.projectRepository.save(project);
            }
        }
    }

    async create(createLeadDto: CreateLeadDto) {
        try {
            const lead = this.leadRepository.create({
                ...createLeadDto,
                fecha: createLeadDto.fecha || new Date().toISOString().split('T')[0],
                interacciones: createLeadDto.interacciones || []
            });
            await this.leadRepository.save(lead);

            if (lead.propiedad && lead.estado === 'Cerrado') {
                await this.updatePropertyStatus(lead.propiedad, 'Vendido');
            }

            return lead;
        } catch (error) {
            this.handleDBExceptions(error);
        }
    }

    async findAll() {
        try {
            return await this.leadRepository.find({
                order: {
                    fecha: 'DESC' // Show newest leads first
                }
            });
        } catch (error) {
            this.handleDBExceptions(error);
        }
    }

    async findOne(id: string) {
        const lead = await this.leadRepository.findOneBy({ id });

        if (!lead) {
            throw new NotFoundException(`Lead with id: "${id}" not found`);
        }

        return lead;
    }

    async update(id: string, updateLeadDto: UpdateLeadDto, user: User) {
        const lead = await this.findOne(id);
        const oldPropiedad = lead.propiedad;
        const oldEstado = lead.estado;

        if (updateLeadDto.vendedor && updateLeadDto.vendedor !== lead.vendedor) {
            // Enforce leads.assign role check (admin only)
            if (!user.roles.includes('admin')) {
                throw new ForbiddenException('Only admin users can assign leads to other agents');
            }
        }

        const preloadedLead = await this.leadRepository.preload({
            id,
            ...updateLeadDto
        });

        if (!preloadedLead) {
            throw new NotFoundException(`Lead with id: "${id}" not found`);
        }

        try {
            await this.leadRepository.save(preloadedLead);

            // Handle automatic property status transitions
            const newPropiedad = preloadedLead.propiedad;
            const newEstado = preloadedLead.estado;
            await this.handlePropertyStatusTransition(oldPropiedad, oldEstado, newPropiedad, newEstado);

            return this.findOne(id);
        } catch (error) {
            this.handleDBExceptions(error);
        }
    }

    async remove(id: string) {
        const lead = await this.findOne(id);
        const propiedadName = lead.propiedad;
        const estado = lead.estado;

        await this.leadRepository.remove(lead);

        if (propiedadName && estado === 'Cerrado') {
            await this.updatePropertyStatus(propiedadName, 'Disponible');
        }

        return { deleted: true };
    }

    async addInteraccion(leadId: string, createInteraccionDto: CreateInteraccionDto) {
        const lead = await this.findOne(leadId);
        
        try {
            const interaccion = this.interaccionRepository.create({
                ...createInteraccionDto,
                lead
            });
            await this.interaccionRepository.save(interaccion);
            
            // Return the saved interaction
            return interaccion;
        } catch (error) {
            this.handleDBExceptions(error);
        }
    }

    async deleteAllLeads() {
        try {
            // First delete all interacciones to be safe
            await this.interaccionRepository.createQueryBuilder('interaccion')
                .delete()
                .where({})
                .execute();

            // Then delete all leads
            return await this.leadRepository.createQueryBuilder('lead')
                .delete()
                .where({})
                .execute();
        } catch (error) {
            this.handleDBExceptions(error);
        }
    }

    private handleDBExceptions(error: any) {
        this.logger.error(error);
        throw new InternalServerErrorException('Unexpected error, check server logs');
    }
}
