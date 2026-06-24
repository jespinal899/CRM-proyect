import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Interaccion } from './interaccion.entity';

@Entity({ name: 'leads' })
export class Lead {

    @ApiProperty({
        example: 'cd533345-f1f3-48c9-a62e-7dc2da50c8f8',
        description: 'ID único del lead',
        uniqueItems: true
    })
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ApiProperty({
        example: 'Roberto Garza',
        description: 'Nombre completo del prospecto'
    })
    @Column('text')
    nombre: string;

    @ApiProperty({
        example: 'rgarza@gmail.com',
        description: 'Correo electrónico de contacto'
    })
    @Column('text')
    email: string;

    @ApiProperty({
        example: '33-1234-5678',
        description: 'Teléfono de contacto'
    })
    @Column('text')
    telefono: string;

    @ApiProperty({
        example: 'Torre Esmeralda',
        description: 'Proyecto de interés'
    })
    @Column('text')
    proyecto: string;

    @ApiProperty({
        example: 'Torre Esmeralda 301',
        description: 'Propiedad de interés',
        required: false
    })
    @Column('text', {
        nullable: true
    })
    propiedad?: string;

    @ApiProperty({
        example: 'Nuevo',
        description: 'Estado actual del lead (Nuevo, Seguimiento, Cerrado, Perdido)'
    })
    @Column('text', {
        default: 'Nuevo'
    })
    estado: string;

    @ApiProperty({
        example: '2025-06-18',
        description: 'Fecha de registro del lead'
    })
    @Column('text')
    fecha: string;

    @ApiProperty({
        example: 'Carlos Méndez',
        description: 'Vendedor asignado'
    })
    @Column('text')
    vendedor: string;

    @ApiProperty({
        example: 'Facebook Ads',
        description: 'Fuente de origen del lead'
    })
    @Column('text')
    fuente: string;

    @ApiProperty({
        example: '$3,000,000 - $4,000,000',
        description: 'Rango presupuestal del lead'
    })
    @Column('text')
    presupuesto: string;

    @ApiProperty({
        example: 'Cliente muy interesado.',
        description: 'Notas y comentarios del lead',
        required: false
    })
    @Column('text', {
        nullable: true
    })
    notas?: string;

    @ApiProperty({
        description: 'Lista de interacciones con el cliente'
    })
    @OneToMany(
        () => Interaccion,
        (interaccion) => interaccion.lead,
        { cascade: true, eager: true }
    )
    interacciones: Interaccion[];
}
