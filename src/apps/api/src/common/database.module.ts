import { Module, Global } from '@nestjs/common';
import { PrismaClient } from '@mcp-marketplace/database';

@Global()
@Module({
  providers: [
    {
      provide: 'PRISMA',
      useValue: new PrismaClient(),
    },
  ],
  exports: ['PRISMA'],
})
export class DatabaseModule {}
