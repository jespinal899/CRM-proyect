import {
  BadRequestException,
  HttpException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import {
  ArrayContains,
  Between,
  DataSource,
  ILike,
  In,
  LessThanOrEqual,
  MoreThanOrEqual,
  Repository,
} from 'typeorm';

import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { PaginationDto } from 'src/common/dtos/pagination.dto';

import { validate as isUUID } from 'uuid';
import { ProductImage, Product } from './entities';
import { User } from '../auth/entities/user.entity';
import { Project } from '../projects/entities/project.entity';

@Injectable()
export class ProductsService {
  private readonly logger = new Logger('ProductsService');

  constructor(
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,

    @InjectRepository(ProductImage)
    private readonly productImageRepository: Repository<ProductImage>,

    @InjectRepository(Project)
    private readonly projectRepository: Repository<Project>,

    private readonly dataSource: DataSource,
  ) {}

  private mapPropertyToFrontend(product: Product) {
    const metadata = {
      proyecto: product.project?.nombre || 'General',
      tipo: product.tipo || 'Casa',
      estado: product.estado || 'Disponible',
      m2: product.m2 || 0,
      recamaras: product.recamaras || 0,
      banos: product.banos || 0,
      ubicacion: product.ubicacion || '',
      nivel: product.nivel,
      color: product.color || 'from-blue-500 to-indigo-600',
      descripcion: product.description || ''
    };
    
    const { project, ...rest } = product;
    
    return {
      ...rest,
      description: JSON.stringify(metadata),
      images: product.images ? product.images.map(img => img.url) : []
    };
  }

  private async updateProjectUnits(projectId: string) {
    const project = await this.projectRepository.findOne({
      where: { id: projectId },
      relations: { properties: true }
    });
    if (project) {
      const soldOrReservedCount = project.properties.filter(p => p.estado === 'Vendido' || p.estado === 'Reservado').length;
      project.unidadesDisponibles = Math.max(0, project.unidadesTotal - soldOrReservedCount);
      await this.projectRepository.save(project);
    }
  }

  async create(createProductDto: CreateProductDto, user: User) {
    try {
      const { images = [], ...productDetails } = createProductDto;

      let project: Project = null;
      let extraFields = {};

      if (productDetails.description && productDetails.description.startsWith('{')) {
        try {
          const meta = JSON.parse(productDetails.description);
          if (meta.proyecto) {
            project = await this.projectRepository.findOne({
              where: { nombre: meta.proyecto },
              relations: { properties: true }
            });
            if (project && project.properties.length >= project.unidadesTotal) {
              throw new BadRequestException(`El proyecto "${project.nombre}" ya ha alcanzado su límite de ${project.unidadesTotal} unidades/lotes.`);
            }
          }
          extraFields = {
            m2: meta.m2 || 0,
            recamaras: meta.recamaras || 0,
            banos: meta.banos || 0,
            ubicacion: meta.ubicacion || '',
            nivel: meta.nivel,
            estado: meta.estado || 'Disponible',
            tipo: meta.tipo || 'Casa',
            color: meta.color || 'from-blue-500 to-indigo-600',
            description: meta.descripcion || ''
          };
        } catch (e) {
          if (e instanceof BadRequestException) {
            throw e;
          }
          extraFields = { description: productDetails.description };
        }
      } else {
        extraFields = { description: productDetails.description };
      }

      const product = this.productRepository.create({
        ...productDetails,
        ...extraFields,
        project,
        images: images.map((image) =>
          this.productImageRepository.create({ url: image }),
        ),
        user,
      });

      await this.productRepository.save(product);

      if (project) {
        await this.updateProjectUnits(project.id);
      }

      return this.mapPropertyToFrontend(product);
    } catch (error) {
      this.handleDBExceptions(error);
    }
  }

  async findAll(paginationDto: PaginationDto) {
    const {
      limit = 10,
      offset = 0,
      gender = '',
      minPrice,
      maxPrice,
      sizes,
      q: query,
    } = paginationDto;

    const sizesArray = sizes ? sizes.toUpperCase().split(',') : undefined;

    const priceWhere =
      minPrice !== undefined && maxPrice !== undefined
        ? Between(minPrice, maxPrice)
        : minPrice !== undefined
        ? MoreThanOrEqual(minPrice)
        : maxPrice !== undefined
        ? LessThanOrEqual(maxPrice)
        : undefined;

    const products = await this.productRepository.find({
      take: limit,
      skip: offset,
      relations: {
        images: true,
        project: true
      },
      order: {
        id: 'ASC',
      },
      where: {
        gender: gender ? gender : undefined,
        price: priceWhere,
        sizes: sizesArray ? ArrayContains(sizesArray) : undefined,
        title: query ? ILike(`%${query}%`) : undefined,
      },
    });

    const totalProducts = await this.productRepository.count({
      where: {
        gender: gender ? gender : undefined,
        price: priceWhere,
        sizes: sizesArray ? ArrayContains(sizesArray) : undefined,
        title: query ? ILike(`%${query}%`) : undefined,
      },
    });

    return {
      count: totalProducts,
      pages: Math.ceil(totalProducts / limit),
      products: products.map((product) => this.mapPropertyToFrontend(product)),
    };
  }

  async findOne(term: string) {
    let product: Product;

    if (isUUID(term)) {
      product = await this.productRepository.findOne({
        where: { id: term },
        relations: { images: true, project: true }
      });
    } else {
      const queryBuilder = this.productRepository.createQueryBuilder('prod');
      product = await queryBuilder
        .where('UPPER(title) =:title or slug =:slug', {
          title: term.toUpperCase(),
          slug: term.toLowerCase(),
        })
        .leftJoinAndSelect('prod.images', 'prodImages')
        .leftJoinAndSelect('prod.project', 'prodProject')
        .getOne();
    }

    if (!product) throw new NotFoundException(`Product with ${term} not found`);

    return product;
  }

  async findOnePlain(term: string) {
    const product = await this.findOne(term);
    return this.mapPropertyToFrontend(product);
  }

  async update(id: string, updateProductDto: UpdateProductDto, user: User) {
    const { images, ...toUpdate } = updateProductDto;

    const currentProduct = await this.productRepository.findOne({
      where: { id },
      relations: { project: true }
    });

    if (!currentProduct)
      throw new NotFoundException(`Product with id: ${id} not found`);

    const oldProjectId = currentProduct.project?.id;

    let project: Project = null;
    let extraFields = {};

    if (toUpdate.description && toUpdate.description.startsWith('{')) {
      try {
        const meta = JSON.parse(toUpdate.description);
        if (meta.proyecto) {
          project = await this.projectRepository.findOne({
            where: { nombre: meta.proyecto },
            relations: { properties: true }
          });
          if (project && project.id !== oldProjectId && project.properties.length >= project.unidadesTotal) {
            throw new BadRequestException(`El proyecto "${project.nombre}" ya ha alcanzado su límite de ${project.unidadesTotal} unidades/lotes.`);
          }
        }
        extraFields = {
          m2: meta.m2 || 0,
          recamaras: meta.recamaras || 0,
          banos: meta.banos || 0,
          ubicacion: meta.ubicacion || '',
          nivel: meta.nivel,
          estado: meta.estado || 'Disponible',
          tipo: meta.tipo || 'Casa',
          color: meta.color || 'from-blue-500 to-indigo-600',
          description: meta.descripcion || ''
        };
      } catch (e) {
        if (e instanceof BadRequestException) {
          throw e;
        }
        extraFields = { description: toUpdate.description };
      }
    } else {
      extraFields = { description: toUpdate.description };
    }

    const product = await this.productRepository.preload({ 
      id, 
      ...toUpdate, 
      ...extraFields,
      project
    });

    if (!product)
      throw new NotFoundException(`Product with id: ${id} not found`);

    // Create query runner
    const queryRunner = this.dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      if (images) {
        await queryRunner.manager.delete(ProductImage, { product: { id } });

        product.images = images.map((image) =>
          this.productImageRepository.create({ url: image }),
        );
      }

      product.user = user;

      await queryRunner.manager.save(product);

      await queryRunner.commitTransaction();
      await queryRunner.release();

      if (project) {
        await this.updateProjectUnits(project.id);
      }
      if (oldProjectId && oldProjectId !== project?.id) {
        await this.updateProjectUnits(oldProjectId);
      }

      return this.findOnePlain(id);
    } catch (error) {
      await queryRunner.rollbackTransaction();
      await queryRunner.release();
      this.handleDBExceptions(error);
    }
  }

  async remove(id: string) {
    const product = await this.findOne(id);
    const projectId = product.project?.id;

    await this.productRepository.remove(product);

    if (projectId) {
      await this.updateProjectUnits(projectId);
    }
  }

  private handleDBExceptions(error: any) {
    if (error instanceof HttpException) throw error;
    if (error.code === '23505') throw new BadRequestException(error.detail);

    this.logger.error(error);
    throw new InternalServerErrorException(
      'Unexpected error, check server logs',
    );
  }

  async deleteAllProducts() {
    const query = this.productRepository.createQueryBuilder('product');

    try {
      return await query.delete().where({}).execute();
    } catch (error) {
      this.handleDBExceptions(error);
    }
  }
}
