import { PartialType } from '@nestjs/swagger';
import { CreateArteDto } from './create-arte.dto';

export class UpdateArteDto extends PartialType(CreateArteDto) {}
