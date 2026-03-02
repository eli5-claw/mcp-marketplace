import { Controller, Post, UseGuards } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { RegistrySyncService } from '../servers/registry-sync.service';
import { JwtAuthGuard } from '../common/jwt-auth.guard';

@ApiTags('admin')
@Controller('admin')
export class AdminController {
  constructor(private readonly registrySyncService: RegistrySyncService) {}

  @Post('sync-registry')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Sync servers from official MCP registry' })
  async syncRegistry() {
    const result = await this.registrySyncService.syncRegistry();
    return {
      success: true,
      message: 'Registry sync completed',
      stats: result,
    };
  }
}
