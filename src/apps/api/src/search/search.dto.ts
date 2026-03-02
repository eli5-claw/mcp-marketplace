import { 
  IsString, 
  IsOptional, 
  IsArray, 
  IsNumber,
  IsBoolean,
  Min,
  Max,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class SearchRequestDto {
  @ApiProperty()
  @IsString()
  query: string;

  @ApiPropertyOptional()
  @IsOptional()
  context?: {
    agentId?: string;
    taskDescription?: string;
    requiredCapabilities?: string[];
    preferredTransport?: string;
    maxLatencyMs?: number;
  };

  @ApiPropertyOptional()
  @IsOptional()
  filters?: {
    categories?: string[];
    runtime?: string[];
    transport?: string[];
    minRating?: number;
    verifiedOnly?: boolean;
    organizationId?: string;
  };

  @ApiPropertyOptional({ default: 5 })
  @IsNumber()
  @Min(1)
  @Max(20)
  @IsOptional()
  limit?: number = 5;
}

export class SearchResultDto {
  @ApiProperty()
  server: {
    id: string;
    slug: string;
    name: string;
    description: string;
    installCommand: string;
  };

  @ApiProperty()
  rank: number;

  @ApiProperty()
  scores: {
    relevance: number;
    quality: number;
    popularity: number;
    confidence: number;
  };

  @ApiProperty()
  explanation: string;

  @ApiProperty()
  matchedCapabilities: string[];
}

export class SearchResponseDto {
  @ApiProperty()
  queryId: string;

  @ApiProperty({ type: [SearchResultDto] })
  results: SearchResultDto[];

  @ApiProperty()
  totalResults: number;
}
