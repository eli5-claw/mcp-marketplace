import { 
  IsInt, 
  IsString, 
  IsOptional, 
  Min, 
  Max, 
  MinLength,
  MaxLength,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateReviewDto {
  @ApiProperty({ minimum: 1, maximum: 5 })
  @IsInt()
  @Min(1)
  @Max(5)
  rating: number;

  @ApiProperty()
  @IsString()
  @MinLength(5)
  @MaxLength(200)
  title: string;

  @ApiProperty()
  @IsString()
  @MinLength(20)
  @MaxLength(2000)
  content: string;

  @ApiPropertyOptional()
  @IsOptional()
  categories?: {
    documentation?: number;
    reliability?: number;
    easeOfUse?: number;
    performance?: number;
  };

  @ApiPropertyOptional()
  @IsString()
  @IsOptional()
  versionTested?: string;
}

export class ReviewResponseDto {
  @ApiProperty()
  id: string;

  @ApiProperty()
  rating: number;

  @ApiProperty()
  title: string;

  @ApiProperty()
  content: string;

  @ApiProperty()
  categories: {
    documentation: number;
    reliability: number;
    easeOfUse: number;
    performance: number;
  };

  @ApiProperty()
  verified: boolean;

  @ApiProperty()
  versionTested?: string;

  @ApiProperty()
  helpfulCount: number;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  author: {
    id: string;
    name?: string;
    avatarUrl?: string;
  };
}
