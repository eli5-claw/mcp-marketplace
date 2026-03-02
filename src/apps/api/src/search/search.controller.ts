import { Controller, Post, Body, Query } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse } from '@nestjs/swagger';
import { SearchService } from './search.service';
import { SemanticSearchService } from './semantic-search.service';
import { SearchRequestDto, SearchResponseDto } from './search.dto';

@ApiTags('search')
@Controller('search')
export class SearchController {
  constructor(
    private readonly searchService: SearchService,
    private readonly semanticSearchService: SemanticSearchService,
  ) {}

  @Post()
  @ApiOperation({ summary: 'Semantic search for servers' })
  @ApiResponse({ status: 200, type: SearchResponseDto })
  async search(@Body() dto: SearchRequestDto) {
    // Use semantic search with pgvector if available
    return this.semanticSearchService.semanticSearch(dto);
  }

  @Post('legacy')
  @ApiOperation({ summary: 'Legacy keyword search for servers' })
  @ApiResponse({ status: 200, type: SearchResponseDto })
  async legacySearch(@Body() dto: SearchRequestDto) {
    // Fallback to keyword-based search
    return this.searchService.search(dto);
  }
}
