import { Injectable } from '@nestjs/common';

@Injectable()
export class PaginationService {
  paginate<T>(items: T[], page: number, perPage: number) {
    const total = items.length;
    const totalPages = Math.ceil(total / perPage);
    const start = (page - 1) * perPage;
    const end = start + perPage;
    const data = items.slice(start, end);

    return {
      data,
      pagination: {
        page,
        perPage,
        total,
        totalPages,
      },
    };
  }
}
