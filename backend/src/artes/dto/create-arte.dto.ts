import { IsArray, IsOptional, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateArteDto {

    @ApiProperty({
        description: 'Nombre del arte',
        example: 'Post Instagram — Departamentos Vista Ciudad'
    })
    @IsString()
    @MinLength(1)
    nombre: string;

    @ApiProperty({
        description: 'Proyecto al que pertenece',
        example: 'Torre Esmeralda'
    })
    @IsString()
    @MinLength(1)
    proyecto: string;

    @ApiProperty({
        description: 'Categoría (e.g. Brochure, Plano, Video, Instagram Post)',
        example: 'Instagram Post'
    })
    @IsString()
    @MinLength(1)
    categoria: string;

    @ApiProperty({
        description: 'Tipo de archivo (imagen, pdf, video, otro)',
        example: 'imagen'
    })
    @IsString()
    @MinLength(1)
    tipoArchivo: string;

    @ApiProperty({
        description: 'URL de vista previa del archivo'
    })
    @IsString()
    previewUrl: string;

    @ApiProperty({
        description: 'URL del archivo real para descarga'
    })
    @IsString()
    fileUrl: string;

    @ApiProperty({
        description: 'Tamaño del archivo en string (e.g. "2.4 MB")'
    })
    @IsString()
    tamaño: string;

    @ApiProperty({
        description: 'Dimensiones o duración (e.g. "1080×1080 px")',
        required: false
    })
    @IsString()
    @IsOptional()
    dimensiones?: string;

    @ApiProperty({
        description: 'Nombre de quien sube el arte',
        required: false
    })
    @IsString()
    @IsOptional()
    subidoPor?: string;

    @ApiProperty({
        description: 'Descripción breve',
        required: false
    })
    @IsString()
    @IsOptional()
    descripcion?: string;

    @ApiProperty({
        description: 'Etiquetas de búsqueda asociadas',
        required: false
    })
    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    etiquetas?: string[];

    @ApiProperty({
        description: 'Clases de degradado CSS para fallback',
        required: false
    })
    @IsString()
    @IsOptional()
    colorPlaceholder?: string;
}
