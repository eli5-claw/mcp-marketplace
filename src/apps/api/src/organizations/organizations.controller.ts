import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { OrganizationsService } from './organizations.service';
import { CreateOrganizationDto, OrganizationResponseDto } from './organizations.dto';
import { JwtAuthGuard } from '../common/jwt-auth.guard';

@ApiTags('organizations')
@Controller('organizations')
export class OrganizationsController {
  constructor(private readonly orgsService: OrganizationsService) {}

  @Get('my')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Get my organizations' })
  async getMyOrganizations(@Request() req) {
    return this.orgsService.getUserOrganizations(req.user.sub);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create organization' })
  @ApiResponse({ status: 201, type: OrganizationResponseDto })
  async create(@Body() dto: CreateOrganizationDto, @Request() req) {
    return this.orgsService.create(dto, req.user.sub);
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get organization by slug' })
  @ApiResponse({ status: 200, type: OrganizationResponseDto })
  async findOne(@Param('slug') slug: string) {
    return this.orgsService.findOne(slug);
  }

  @Get(':slug/servers')
  @ApiOperation({ summary: 'Get organization servers' })
  async getServers(@Param('slug') slug: string) {
    return this.orgsService.getServers(slug);
  }
}
