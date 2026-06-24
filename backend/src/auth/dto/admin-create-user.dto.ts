import { IsArray, IsBoolean, IsOptional, IsString } from 'class-validator';
import { CreateUserDto } from './create-user.dto';

export class AdminCreateUserDto extends CreateUserDto {
    @IsArray()
    @IsString({ each: true })
    @IsOptional()
    roles?: string[];

    @IsBoolean()
    @IsOptional()
    isActive?: boolean;
}
