import { Column, Entity, ManyToOne, PrimaryGeneratedColumn, CreateDateColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { User } from '../../auth/entities/user.entity';

@Entity({ name: 'artes' })
export class Arte {

    @ApiProperty({
        example: 'cd533345-f1f3-48c9-a62e-7dc2da50c8f8',
        description: 'ID único del arte',
        uniqueItems: true
    })
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ApiProperty({
        example: 'Post Instagram — Departamentos Vista Ciudad',
        description: 'Nombre del archivo o recurso de marketing'
    })
    @Column('text')
    nombre: string;

    @ApiProperty({
        example: 'Torre Esmeralda',
        description: 'Proyecto al que pertenece el arte'
    })
    @Column('text')
    proyecto: string;

    @ApiProperty({
        example: 'Instagram Post',
        description: 'Categoría del arte (e.g. Brochure, Instagram Story, Plano)'
    })
    @Column('text')
    categoria: string;

    @ApiProperty({
        example: 'imagen',
        description: 'Tipo de archivo (imagen, pdf, video, otro)'
    })
    @Column('text')
    tipoArchivo: string;

    @ApiProperty({
        example: 'http://localhost:3000/api/files/product/image.jpg',
        description: 'URL de previsualización'
    })
    @Column('text')
    previewUrl: string;

    @ApiProperty({
        example: 'http://localhost:3000/api/files/product/image.jpg',
        description: 'URL completa del archivo para descarga'
    })
    @Column('text')
    fileUrl: string;

    @ApiProperty({
        example: '2.4 MB',
        description: 'Tamaño legible del archivo'
    })
    @Column('text')
    tamaño: string;

    @ApiProperty({
        example: '1080×1080 px',
        description: 'Dimensiones o información adicional de extensión',
        required: false
    })
    @Column('text', {
        nullable: true
    })
    dimensiones?: string;

    @ApiProperty({
        example: 'Admin Marketing',
        description: 'Nombre de la persona que subió el archivo'
    })
    @Column('text', {
        default: 'Usuario'
    })
    subidoPor: string;

    @ApiProperty({
        example: 'Post cuadrado para Instagram mostrando vistas.',
        description: 'Descripción del arte',
        required: false
    })
    @Column('text', {
        nullable: true
    })
    descripcion?: string;

    @ApiProperty({
        example: ['lujo', 'vista', 'instagram'],
        description: 'Etiquetas de búsqueda asociadas'
    })
    @Column('text', {
        array: true,
        default: []
    })
    etiquetas: string[];

    @ApiProperty({
        example: 'from-emerald-500 to-teal-600',
        description: 'Gradiente de color fallback'
    })
    @Column('text', {
        default: 'from-gray-400 to-gray-600'
    })
    colorPlaceholder: string;

    @ApiProperty({
        description: 'Fecha en la que se cargó el archivo'
    })
    @CreateDateColumn()
    fechaSubida: Date;

    @ManyToOne(
        () => User,
        { eager: true, nullable: true }
    )
    user: User;
}
