import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from 'typeorm';
import { ApiProperty } from '@nestjs/swagger';
import { Lead } from './lead.entity';

@Entity({ name: 'interacciones' })
export class Interaccion {

    @ApiProperty({
        example: 'cd533345-f1f3-48c9-a62e-7dc2da50c8f8',
        description: 'ID único de la interacción',
        uniqueItems: true
    })
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ApiProperty({
        example: 'llamada',
        description: 'Tipo de interacción (llamada, nota, reunion, email, whatsapp, visita, cierre)'
    })
    @Column('text')
    tipo: string;

    @ApiProperty({
        example: 'Primer contacto telefónico',
        description: 'Título descriptivo de la acción'
    })
    @Column('text')
    titulo: string;

    @ApiProperty({
        example: 'El cliente preguntó por departamentos en pisos altos...',
        description: 'Detalles minuciosos de la conversación o evento'
    })
    @Column('text')
    descripcion: string;

    @ApiProperty({
        example: '2025-06-18',
        description: 'Fecha en la que ocurrió el contacto'
    })
    @Column('text')
    fecha: string;

    @ApiProperty({
        example: '10:30',
        description: 'Hora del contacto'
    })
    @Column('text')
    hora: string;

    @ApiProperty({
        example: 'Carlos Méndez',
        description: 'Vendedor que interactuó'
    })
    @Column('text')
    vendedor: string;

    @ApiProperty({
        example: 'positivo',
        description: 'Resultado percibido de la interacción (positivo, negativo, neutro)',
        required: false
    })
    @Column('text', {
        nullable: true
    })
    resultado?: string;

    @ApiProperty({
        example: '15 min',
        description: 'Duración de la acción',
        required: false
    })
    @Column('text', {
        nullable: true
    })
    duracion?: string;

    @ManyToOne(
        () => Lead,
        (lead) => lead.interacciones,
        { onDelete: 'CASCADE' }
    )
    lead: Lead;
}
