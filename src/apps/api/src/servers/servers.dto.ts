import { 
  IsString, 
  IsOptional, 
  IsArray, 
  IsEnum, 
  IsUrl,
  MinLength,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateServerDto {
  @ApiProperty()
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  name: string;

  @ApiProperty()
  @IsString()
  @MinLength(50)
  description: string;

  @ApiPropertyOptional()
  @IsString()
  @MaxLength(280)
  shortDescription?: string;

  @ApiProperty()
  @IsUrl()
  repositoryUrl: string;

  @ApiPropertyOptional()
  @IsUrl()
  homepageUrl?: string;

  @ApiProperty({ enum: ['stdio', 'sse', 'websocket'] })
  @IsEnum(['stdio', 'sse', 'websocket'])
  transport: 'stdio' | 'sse' | 'websocket';

  @ApiProperty({ enum: ['node', 'python', 'docker', 'binary'] })
  @IsEnum(['node', 'python', 'docker', 'binary'])
  runtime: 'node' | 'python' | 'docker' | 'binary';

  @ApiProperty()
  @IsArray()
  @IsString({ each: true })
  categories: string[];

  @ApiPropertyOptional()
  @IsArray()
  capabilities?: Array<{
    type: 'resource' | 'tool' | 'prompt';
    name: string;
    description: string;
  }>;
}

export class ServerListItemDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  slug: string;

  @ApiProperty()
  name: string;

  @ApiProperty()
  shortDescription?: string;

  @ApiProperty()
  rating: { average: number; count: number };

  @ApiProperty()
  stats: { installCount: number };

  @ApiProperty()
  categories: string[];

  @ApiProperty()
  transport: string;

  @ApiProperty()
  runtime: string;
}

export class ServerListResponseDto {
  @ApiProperty({ type: [ServerListItemDto] })
  data: ServerListItemDto[];

  @ApiProperty()
  pagination: {
    page: number;
    perPage: number;
    total: number;
    totalPages: number;
  };
}

export class ServerDetailResponseDto extends ServerListItemDto {
  @ApiProperty()
  description: string;

  @ApiProperty()
  repositoryUrl: string;

  @ApiProperty()
  homepageUrl?: string;

  @ApiProperty()
  installCommand: string;

  @ApiProperty()
  configurationSchema: Record<string, unknown>;

  @ApiProperty()
  capabilities: Array<{
    type: string;
    name: string;
    description: string;
  }>;

  @ApiProperty()
  rating: {
    average: number;
    count: number;
    breakdown: Record<string, number>;
  };

  @ApiProperty()
  stats: {
    downloadCount: number;
    installCount: number;
    viewCount: number;
    lastWeekDownloads: number;
  };

  @ApiProperty()
  version: string;

  @ApiProperty()
  publishedAt: Date;
}
