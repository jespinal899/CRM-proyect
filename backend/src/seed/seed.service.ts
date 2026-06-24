import { Injectable } from '@nestjs/common';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { ProductsService } from './../products/products.service';
import { ProjectsService } from './../projects/projects.service';
import { ArtesService } from './../artes/artes.service';
import { LeadsService } from './../leads/leads.service';
import { initialData } from './data/seed-data';
import { User } from '../auth/entities/user.entity';


@Injectable()
export class SeedService {

  constructor(
    private readonly productsService: ProductsService,
    private readonly projectsService: ProjectsService,
    private readonly artesService: ArtesService,
    private readonly leadsService: LeadsService,

    @InjectRepository( User )
    private readonly userRepository: Repository<User>
  ) {}


  async runSeed() {

    await this.deleteTables();
    const adminUser = await this.insertUsers();

    await this.insertNewProjects( adminUser );
    await this.insertNewProducts( adminUser );
    await this.insertNewArtes( adminUser );
    await this.insertNewLeads();

    return 'SEED EXECUTED';
  }

  private async deleteTables() {

    await this.productsService.deleteAllProducts();
    await this.projectsService.deleteAllProjects();
    await this.artesService.deleteAllArtes();
    await this.leadsService.deleteAllLeads();

    const queryBuilder = this.userRepository.createQueryBuilder();
    await queryBuilder
      .delete()
      .where({})
      .execute()

  }

  private async insertUsers() {

    const seedUsers = initialData.users;
    
    const users: User[] = [];

    seedUsers.forEach( user => {
      users.push( this.userRepository.create( user ) )
    });

    const dbUsers = await this.userRepository.save( seedUsers )

    return dbUsers[0];
  }


  private async insertNewProducts( user: User ) {
    await this.productsService.deleteAllProducts();

    const products = initialData.products;

    const insertPromises = [];

    products.forEach( product => {
      insertPromises.push( this.productsService.create( product, user ) );
    });

    await Promise.all( insertPromises );


    return true;
  }

  private async insertNewProjects( user: User ) {
    await this.projectsService.deleteAllProjects();

    const projects = initialData.projects;

    const insertPromises = [];

    projects.forEach( project => {
      insertPromises.push( this.projectsService.create( project, user ) );
    });

    await Promise.all( insertPromises );

    return true;
  }

  private async insertNewArtes( user: User ) {
    await this.artesService.deleteAllArtes();

    const artes = initialData.artes;

    const insertPromises = [];

    artes.forEach( arte => {
      insertPromises.push( this.artesService.create( arte, user ) );
    });

    await Promise.all( insertPromises );

    return true;
  }

  private async insertNewLeads() {
    await this.leadsService.deleteAllLeads();

    const leads = initialData.leads;

    const insertPromises = [];

    leads.forEach( lead => {
      insertPromises.push( this.leadsService.create( lead ) );
    });

    await Promise.all( insertPromises );

    return true;
  }


}
