import { IsOptional, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateInteraccionDto {

    @ApiProperty({
        example: 'llamada',
        description: 'Tipo de interacción (llamada, nota, reunion, email, whatsapp, visita, cierre)'
    })
    @IsString()
    @MinLength(1)
    tipo: string;

    @ApiProperty({
        example: 'Primer contacto telefónico',
        description: 'Título descriptivo de la acción'
    })
    @IsString()
    @MinLength(1)
    titulo: string;

    @ApiProperty({
        example: 'El cliente preguntó por departamentos en pisos altos...',
        description: 'Detalles de la conversación'
    })
    @IsString()
    @MinLength(1)
    descripcion: string;

    @ApiProperty({
        example: '2025-06-18',
        description: 'Fecha en la que ocurrió'
    })
    @IsString()
    @MinLength(1)
    fecha: string;

    @ApiProperty({
        example: '10:30',
        description: 'Hora del contacto'
    })
    @IsString()
    @MinLength(1)
    hora: string;

    @ApiProperty({
        example: 'Carlos Méndez',
        description: 'Vendedor que interactuó'
    })
    @IsString()
    @MinLength(1)
    vendedor: string;

    @ApiProperty({
        example: 'positivo',
        description: 'Resultado percibido',
        required: false
    })
    @IsString()
    @IsOptional()
    resultado?: string;

    @ApiProperty({
        example: '15 min',
        description: 'Duración de la acción',
        required: false
    })
    @IsString()
    @IsOptional()
    duracion?: string;
}
