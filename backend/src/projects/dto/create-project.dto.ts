import { 
    IsArray, 
    IsInt, 
    IsNumber, 
    IsOptional, 
    IsString, 
    Min, 
    MinLength 
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateProjectDto {

    @ApiProperty({
        description: 'Nombre del proyecto',
        example: 'Torre Esmeralda',
        nullable: false
    })
    @IsString()
    @MinLength(1)
    nombre: string;

    @ApiProperty({
        description: 'Descripción del desarrollo',
        example: 'Desarrollo residencial vertical premium...',
        required: false
    })
    @IsString()
    @IsOptional()
    descripcion?: string;

    @ApiProperty({
        description: 'Ubicación física',
        example: 'Zona Dorada, Guadalajara',
        nullable: false
    })
    @IsString()
    @MinLength(1)
    ubicacion: string;

    @ApiProperty({
        description: 'Tipo de inmueble',
        example: 'Departamentos',
        nullable: false
    })
    @IsString()
    @MinLength(1)
    tipo: string;

    @ApiProperty({
        description: 'Total de unidades del desarrollo',
        example: 120,
        nullable: false
    })
    @IsNumber()
    @IsInt()
    @Min(1)
    unidadesTotal: number;

    @ApiProperty({
        description: 'Número de unidades disponibles para venta',
        example: 34,
        required: false
    })
    @IsNumber()
    @IsInt()
    @Min(0)
    @IsOptional()
    unidadesDisponibles?: number;

    @ApiProperty({
        description: 'Avance físico de la obra en porcentaje',
        example: 72,
        required: false
    })
    @IsNumber()
    @IsInt()
    @Min(0)
    @IsOptional()
    progreso?: number;

    @ApiProperty({
        description: 'Estado de comercialización/construcción',
        example: 'En Construcción',
        required: false
    })
    @IsString()
    @IsOptional()
    estado?: string;

    @ApiProperty({
        description: 'Precio mínimo de partida',
        example: '$2,800,000',
        nullable: false
    })
    @IsString()
    @MinLength(1)
    precioDesde: string;

    @ApiProperty({
        description: 'Clases CSS para el degradado visual',
        example: 'from-emerald-600 to-teal-700',
        required: false
    })
    @IsString()
    @IsOptional()
    color?: string;

    @ApiProperty({
        description: 'Detalles del inicio de construcción',
        example: 'Enero 2024',
        required: false
    })
    @IsString()
    @IsOptional()
    inicioObra?: string;

    @ApiProperty({
        description: 'Detalles de la fecha de entrega',
        example: 'Dic 2025',
        required: false
    })
    @IsString()
    @IsOptional()
    entregaEstimada?: string;

    @ApiProperty({
        description: 'Colección de amenidades',
        example: ['Alberca', 'Gimnasio', 'Roof Garden'],
        required: false
    })
    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    amenidades?: string[];

    @ApiProperty({
        description: 'URL de la imagen del proyecto',
        example: 'http://localhost:3000/api/files/product/image.jpg',
        required: false
    })
    @IsString()
    @IsOptional()
    imagen?: string;
}
