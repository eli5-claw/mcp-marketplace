import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  Query, 
  UseGuards,
  Request,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ServersService } from './servers.service';
import { CreateServerDto, ServerListResponseDto, ServerDetailResponseDto } from './servers.dto';
import { JwtAuthGuard } from '../common/jwt-auth.guard';

@ApiTags('servers')
@Controller('servers')
export class ServersController {
  constructor(private readonly serversService: ServersService) {}

  @Get()
  @ApiOperation({ summary: 'List all servers' })
  @ApiResponse({ status: 200, type: ServerListResponseDto })
  async findAll(
    @Query('page') page?: string,
    @Query('perPage') perPage?: string,
    @Query('category') category?: string,
    @Query('search') search?: string,
    @Query('sort') sort?: string,
  ) {
    return this.serversService.findAll({
      page: page ? parseInt(page, 10) : 1,
      perPage: perPage ? parseInt(perPage, 10) : 20,
      category,
      search,
      sort: sort as any,
    });
  }

  @Get('categories')
  @ApiOperation({ summary: 'Get all categories' })
  async getCategories() {
    return this.serversService.getCategories();
  }

  @Get('trending')
  @ApiOperation({ summary: 'Get trending servers' })
  async getTrending(@Query('limit') limit?: string) {
    return this.serversService.getTrending(limit ? parseInt(limit, 10) : 10);
  }

  @Get(':slug')
  @ApiOperation({ summary: 'Get server by slug' })
  @ApiResponse({ status: 200, type: ServerDetailResponseDto })
  @ApiResponse({ status: 404, description: 'Server not found' })
  async findOne(@Param('slug') slug: string) {
    return this.serversService.findOne(slug);
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Create new server' })
  @ApiResponse({ status: 201, type: ServerDetailResponseDto })
  async create(@Body() dto: CreateServerDto, @Request() req) {
    return this.serversService.create(dto, req.user.sub);
  }

  @Post(':slug/install')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Track server install' })
  async trackInstall(@Param('slug') slug: string) {
    return this.serversService.trackInstall(slug);
  }
}
