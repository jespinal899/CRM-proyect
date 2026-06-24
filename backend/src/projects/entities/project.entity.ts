import { Column, Entity, ManyToOne, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../auth/entities/user.entity';
import { Product } from '../../products/entities/product.entity';

@Entity({ name: 'projects' })
export class Project {

    @ApiProperty({
        example: 'cd533345-f1f3-48c9-a62e-7dc2da50c8f8',
        description: 'ID único del proyecto',
        uniqueItems: true
    })
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ApiProperty({
        example: 'Torre Esmeralda',
        description: 'Nombre del proyecto',
        uniqueItems: true
    })
    @Column('text', {
        unique: true,
    })
    nombre: string;

    @ApiProperty({
        example: 'Desarrollo vertical premium con amenidades de lujo en zona exclusiva.',
        description: 'Descripción detallada'
    })
    @Column({
        type: 'text',
        nullable: true
    })
    descripcion: string;

    @ApiProperty({
        example: 'Zona Dorada, Guadalajara',
        description: 'Ubicación física'
    })
    @Column('text')
    ubicacion: string;

    @ApiProperty({
        example: 'Departamentos',
        description: 'Tipo de desarrollo (ej. Departamentos, Casas)'
    })
    @Column('text')
    tipo: string;

    @ApiProperty({
        example: 120,
        description: 'Número total de unidades'
    })
    @Column('int', {
        default: 1
    })
    unidadesTotal: number;

    @ApiProperty({
        example: 34,
        description: 'Número de unidades disponibles'
    })
    @Column('int', {
        default: 1
    })
    unidadesDisponibles: number;

    @ApiProperty({
        example: 72,
        description: 'Progreso del avance de obra (0 a 100)'
    })
    @Column('int', {
        default: 0
    })
    progreso: number;

    @ApiProperty({
        example: 'En Construcción',
        description: 'Estado actual del proyecto'
    })
    @Column('text', {
        default: 'En Preventa'
    })
    estado: string;

    @ApiProperty({
        example: '$2,800,000',
        description: 'Precio base de partida'
    })
    @Column('text')
    precioDesde: string;

    @ApiProperty({
        example: 'from-emerald-600 to-teal-700',
        description: 'Esquema de colores CSS (gradient)'
    })
    @Column('text', {
        default: 'from-emerald-600 to-teal-700'
    })
    color: string;

    @ApiProperty({
        example: 'Enero 2024',
        description: 'Fecha de inicio de la obra'
    })
    @Column('text', {
        default: 'Por definir'
    })
    inicioObra: string;

    @ApiProperty({
        example: 'Dic 2025',
        description: 'Fecha estimada de entrega'
    })
    @Column('text', {
        default: 'Por definir'
    })
    entregaEstimada: string;

    @ApiProperty({
        example: ['Alberca', 'Gimnasio'],
        description: 'Lista de amenidades del desarrollo'
    })
    @Column('text', {
        array: true,
        default: []
    })
    amenidades: string[];

    @ApiProperty({
        example: 'http://localhost:3000/api/files/product/esmeralda.jpg',
        description: 'URL de la imagen del proyecto',
        required: false
    })
    @Column('text', {
        nullable: true
    })
    imagen?: string;

    @OneToMany(
        () => Product,
        (product) => product.project
    )
    properties: Product[];

    @ManyToOne(
        () => User,
        ( user ) => user.projects,
        { eager: true }
    )
    user: User;
}
