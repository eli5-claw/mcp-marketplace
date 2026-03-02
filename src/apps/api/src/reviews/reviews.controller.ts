import { 
  Controller, 
  Get, 
  Post, 
  Body, 
  Param, 
  Query, 
  UseGuards,
  Request,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ReviewsService } from './reviews.service';
import { CreateReviewDto, ReviewResponseDto } from './reviews.dto';
import { JwtAuthGuard } from '../common/jwt-auth.guard';

@ApiTags('reviews')
@Controller('servers/:slug/reviews')
export class ReviewsController {
  constructor(private readonly reviewsService: ReviewsService) {}

  @Get()
  @ApiOperation({ summary: 'Get reviews for a server' })
  @ApiResponse({ status: 200, type: [ReviewResponseDto] })
  async findAll(
    @Param('slug') slug: string,
    @Query('page') page?: string,
    @Query('perPage') perPage?: string,
  ) {
    return this.reviewsService.findAll(slug, {
      page: page ? parseInt(page, 10) : 1,
      perPage: perPage ? parseInt(perPage, 10) : 10,
    });
  }

  @Post()
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'Submit a review' })
  @ApiResponse({ status: 201, type: ReviewResponseDto })
  async create(
    @Param('slug') slug: string,
    @Body() dto: CreateReviewDto,
    @Request() req,
  ) {
    return this.reviewsService.create(slug, dto, req.user.sub);
  }
}
