import { Module } from '@nestjs/common';
import { AdminController } from './admin.controller';
import { RegistrySyncService } from '../servers/registry-sync.service';

@Module({
  controllers: [AdminController],
  providers: [RegistrySyncService],
  exports: [RegistrySyncService],
})
export class AdminModule {}
