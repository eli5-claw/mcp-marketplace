import { Controller, Post, Body, HttpCode, HttpStatus, UseGuards, Request } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { LoginDto, RegisterDto, ClerkAuthDto, AuthResponseDto, ApiKeyResponseDto } from './auth.dto';
import { JwtAuthGuard } from '../common/jwt-auth.guard';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Login with email and password' })
  @ApiResponse({ status: 200, type: AuthResponseDto })
  async login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  @Post('register')
  @ApiOperation({ summary: 'Register new account' })
  @ApiResponse({ status: 201, type: AuthResponseDto })
  async register(@Body() dto: RegisterDto) {
    return this.authService.register(dto);
  }

  @Post('clerk')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({ summary: 'Authenticate using Clerk' })
  @ApiResponse({ status: 200, type: AuthResponseDto })
  async clerkAuth(@Body() dto: ClerkAuthDto) {
    return this.authService.clerkAuth(dto);
  }

  @Post('api-key')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Generate API key for MCP Gateway' })
  @ApiResponse({ status: 201, type: ApiKeyResponseDto })
  async generateApiKey(@Request() req) {
    const result = await this.authService.generateApiKey(req.user.sub);
    return {
      apiKey: result.apiKey,
      message: 'Store this API key securely. It will not be shown again.',
    };
  }
}
