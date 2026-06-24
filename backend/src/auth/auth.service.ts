import { BadRequestException, Injectable, InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';

import * as bcrypt from 'bcrypt';

import { User } from './entities/user.entity';
import { LoginUserDto, CreateUserDto, AdminCreateUserDto, UpdateUserDto } from './dto';
import { JwtPayload } from './interfaces/jwt-payload.interface';


@Injectable()
export class AuthService {

  constructor(
    @InjectRepository(User)
    private readonly userRepository: Repository<User>,

    private readonly jwtService: JwtService,
  ) {}


  async create( createUserDto: CreateUserDto) {
    
    try {

      const { password, ...userData } = createUserDto;
      
      const user = this.userRepository.create({
        ...userData,
        password: bcrypt.hashSync( password, 10 )
      });

      await this.userRepository.save( user )
      delete user.password;

      return {
        user: user,
        token: this.getJwtToken({ id: user.id })
      };
      // TODO: Retornar el JWT de acceso

    } catch (error) {
      this.handleDBErrors(error);
    }

  }

  async login( loginUserDto: LoginUserDto ) {

    const { password, email } = loginUserDto;

    const user = await this.userRepository.findOne({
      where: { email },
      select: { email: true, password: true, id: true, fullName: true, isActive: true, roles: true}
    });

    if ( !user ) 
      throw new UnauthorizedException('Credentials are not valid (email)');
      
    if ( !bcrypt.compareSync( password, user.password ) )
      throw new UnauthorizedException('Credentials are not valid (password)');

    delete user.password;

    return {
      user: user,
      token: this.getJwtToken({ id: user.id })
    };
  }

  async checkAuthStatus( user: User ){

    return {
      user: user,
      token: this.getJwtToken({ id: user.id })
    };

  }


  
  private getJwtToken( payload: JwtPayload ) {
    const token = this.jwtService.sign( payload );
    return token;

  }

  async findAllUsers() {
    return this.userRepository.find({
      order: { fullName: 'ASC' }
    });
  }

  async adminCreate( adminCreateUserDto: AdminCreateUserDto ) {
    try {
      const { password, ...userData } = adminCreateUserDto;
      
      const user = this.userRepository.create({
        ...userData,
        password: bcrypt.hashSync( password, 10 )
      });

      await this.userRepository.save( user );
      delete user.password;

      return user;
    } catch (error) {
      this.handleDBErrors(error);
    }
  }

  async adminUpdate( id: string, updateUserDto: UpdateUserDto ) {
    const user = await this.userRepository.findOneBy({ id });
    if ( !user ) {
      throw new BadRequestException(`User with id ${id} not found`);
    }

    const { password, ...userData } = updateUserDto;

    try {
      if ( password ) {
        user.password = bcrypt.hashSync( password, 10 );
      }

      Object.assign( user, userData );

      await this.userRepository.save( user );
      delete user.password;

      return user;
    } catch (error) {
      this.handleDBErrors(error);
    }
  }

  async adminDelete( id: string ) {
    const user = await this.userRepository.findOneBy({ id });
    if ( !user ) {
      throw new BadRequestException(`User with id ${id} not found`);
    }

    try {
      await this.userRepository.remove( user );
      return { ok: true };
    } catch (error) {
      // Si falla por restricción de clave foránea, lo desactivamos en vez de borrarlo
      user.isActive = false;
      await this.userRepository.save( user );
      return { ok: true, message: 'User deactivated due to active references' };
    }
  }

  private handleDBErrors( error: any ): never {


    if ( error.code === '23505' ) 
      throw new BadRequestException( error.detail );

    console.log(error)

    throw new InternalServerErrorException('Please check server logs');

  }


}
