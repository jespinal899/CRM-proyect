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

import { ProjectsService } from './projects.service';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { Project } from './entities/project.entity';
import { Auth, GetUser } from '../auth/decorators';
import { User } from '../auth/entities/user.entity';
import { ValidRoles } from '../auth/interfaces';

@ApiTags('Projects')
@Controller('projects')
export class ProjectsController {
    constructor(private readonly projectsService: ProjectsService) {}

    @Post()
    @Auth()
    @ApiResponse({ status: 201, description: 'Project was created', type: Project })
    @ApiResponse({ status: 400, description: 'Bad request' })
    @ApiResponse({ status: 403, description: 'Forbidden. Token related.' })
    create(@Body() createProjectDto: CreateProjectDto, @GetUser() user: User) {
        return this.projectsService.create(createProjectDto, user);
    }

    @Get()
    @Auth()
    @ApiResponse({ status: 200, description: 'List of all projects', type: [Project] })
    findAll() {
        return this.projectsService.findAll();
    }

    @Get(':id')
    @Auth()
    @ApiResponse({ status: 200, description: 'Get a single project details', type: Project })
    @ApiResponse({ status: 404, description: 'Not found' })
    findOne(@Param('id') id: string) {
        return this.projectsService.findOne(id);
    }

    @Patch(':id')
    @Auth()
    @ApiResponse({ status: 200, description: 'Project updated successfully', type: Project })
    @ApiResponse({ status: 404, description: 'Not found' })
    update(
        @Param('id', ParseUUIDPipe) id: string,
        @Body() updateProjectDto: UpdateProjectDto,
        @GetUser() user: User
    ) {
        return this.projectsService.update(id, updateProjectDto, user);
    }

    @Delete(':id')
    @Auth(ValidRoles.admin)
    @ApiResponse({ status: 200, description: 'Project deleted successfully' })
    @ApiResponse({ status: 403, description: 'Admin privileges required' })
    @ApiResponse({ status: 404, description: 'Not found' })
    remove(@Param('id', ParseUUIDPipe) id: string) {
        return this.projectsService.remove(id);
    }
}
