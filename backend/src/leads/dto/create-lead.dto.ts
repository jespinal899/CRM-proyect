import { IsArray, IsEmail, IsOptional, IsString, MinLength } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateLeadDto {

    @ApiProperty({ example: 'Roberto Garza', description: 'Nombre completo' })
    @IsString()
    @MinLength(1)
    nombre: string;

    @ApiProperty({ example: 'rgarza@gmail.com', description: 'Correo electrónico' })
    @IsEmail()
    email: string;

    @ApiProperty({ example: '33-1234-5678', description: 'Número telefónico' })
    @IsString()
    @MinLength(1)
    telefono: string;

    @ApiProperty({ example: 'Torre Esmeralda', description: 'Proyecto de interés' })
    @IsString()
    @MinLength(1)
    proyecto: string;

    @ApiProperty({ example: 'Torre Esmeralda 301', description: 'Propiedad de interés', required: false })
    @IsString()
    @IsOptional()
    propiedad?: string;

    @ApiProperty({ example: 'Nuevo', description: 'Estado actual', required: false })
    @IsString()
    @IsOptional()
    estado?: string;

    @ApiProperty({ example: '2025-06-18', description: 'Fecha de registro', required: false })
    @IsString()
    @IsOptional()
    fecha?: string;

    @ApiProperty({ example: 'Carlos Méndez', description: 'Vendedor asignado' })
    @IsString()
    @MinLength(1)
    vendedor: string;

    @ApiProperty({ example: 'Facebook Ads', description: 'Fuente de origen' })
    @IsString()
    @MinLength(1)
    fuente: string;

    @ApiProperty({ example: '$3,000,000 - $4,000,000', description: 'Rango presupuestal' })
    @IsString()
    @MinLength(1)
    presupuesto: string;

    @ApiProperty({ example: 'Interesado en departamentos altos', description: 'Comentarios adicionales', required: false })
    @IsString()
    @IsOptional()
    notas?: string;

    @ApiProperty({ description: 'Interacciones iniciales del lead', required: false })
    @IsArray()
    @IsOptional()
    interacciones?: any[];
}
