import { 
    Controller, 
    Get, 
    Post, 
    Body, 
    Patch, 
    Param, 
    Delete, 
    ParseUUIDPipe 
} from '@nestjs/common';
import { ApiResponse, ApiTags } from '@nestjs/swagger';

import { ArtesService } from './artes.service';
import { CreateArteDto } from './dto/create-arte.dto';
import { UpdateArteDto } from './dto/update-arte.dto';
import { Arte } from './entities/arte.entity';
import { Auth, GetUser } from '../auth/decorators';
import { User } from '../auth/entities/user.entity';

@ApiTags('Artes')
@Controller('artes')
export class ArtesController {
    constructor(private readonly artesService: ArtesService) {}

    @Post()
    @Auth()
    @ApiResponse({ status: 201, description: 'Arte was created', type: Arte })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 403, description: 'Forbidden. Token related.' })
    create(@Body() createArteDto: CreateArteDto, @GetUser() user: User) {
        return this.artesService.create(createArteDto, user);
    }

    @Get()
    @Auth()
    @ApiResponse({ status: 200, description: 'List of all artes', type: [Arte] })
    findAll() {
        return this.artesService.findAll();
    }

    @Get(':id')
    @Auth()
    @ApiResponse({ status: 200, description: 'Get a single arte details', type: Arte })
    @ApiResponse({ status: 404, description: 'Not found' })
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.artesService.findOne(id);
    }

    @Patch(':id')
    @Auth()
    @ApiResponse({ status: 200, description: 'Arte updated successfully', type: Arte })
    @ApiResponse({ status: 404, description: 'Not found' })
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updateArteDto: UpdateArteDto,
        @GetUser() user: User
    ) {
        return this.artesService.update(id, updateArteDto, user);
    }

    @Delete(':id')
    @Auth()
    @ApiResponse({ status: 200, description: 'Arte deleted successfully' })
    @ApiResponse({ status: 404, description: 'Not found' })
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.artesService.remove(id);
    }
}
