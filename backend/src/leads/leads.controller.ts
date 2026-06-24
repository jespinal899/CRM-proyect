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

import { LeadsService } from './leads.service';
import { CreateLeadDto } from './dto/create-lead.dto';
import { UpdateLeadDto } from './dto/update-lead.dto';
import { CreateInteraccionDto } from './dto/create-interaccion.dto';
import { Lead } from './entities/lead.entity';
import { Interaccion } from './entities/interaccion.entity';
import { Auth, GetUser } from '../auth/decorators';
import { User } from '../auth/entities/user.entity';
import { ValidRoles } from '../auth/interfaces';

@ApiTags('Leads')
@Controller('leads')
export class LeadsController {
    constructor(private readonly leadsService: LeadsService) {}

    @Post()
    @Auth()
    @ApiResponse({ status: 201, description: 'Lead was created', type: Lead })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 403, description: 'Forbidden. Token related.' })
    create(@Body() createLeadDto: CreateLeadDto) {
        return this.leadsService.create(createLeadDto);
    }

    @Get()
    @Auth()
    @ApiResponse({ status: 200, description: 'List of all leads', type: [Lead] })
    findAll() {
        return this.leadsService.findAll();
    }

    @Get(':id')
    @Auth()
    @ApiResponse({ status: 200, description: 'Get a single lead details', type: Lead })
    @ApiResponse({ status: 404, description: 'Not found' })
    findOne(@Param('id', ParseUUIDPipe) id: string) {
        return this.leadsService.findOne(id);
    }

    @Patch(':id')
    @Auth()
    @ApiResponse({ status: 200, description: 'Lead updated successfully', type: Lead })
    @ApiResponse({ status: 404, description: 'Not found' })
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updateLeadDto: UpdateLeadDto,
        @GetUser() user: User
    ) {
        return this.leadsService.update(id, updateLeadDto, user);
    }

    @Delete(':id')
    @Auth(ValidRoles.admin)
    @ApiResponse({ status: 200, description: 'Lead deleted successfully' })
    @ApiResponse({ status: 404, description: 'Not found' })
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.leadsService.remove(id);
    }

    @Post(':id/interacciones')
    @Auth()
    @ApiResponse({ status: 201, description: 'Interaction was added to the lead', type: Interaccion })
    @ApiResponse({ status: 404, description: 'Lead not found' })
    addInteraccion(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() createInteraccionDto: CreateInteraccionDto
    ) {
        return this.leadsService.addInteraccion(id, createInteraccionDto);
    }
}
