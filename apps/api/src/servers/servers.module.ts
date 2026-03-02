import { Module } from '@nestjs/common';
import { ServersController } from './servers.controller';
import { ServersService } from './servers.service';
import { RegistrySyncService } from './registry-sync.service';

@Module({
  controllers: [ServersController],
  providers: [ServersService, RegistrySyncService],
  exports: [ServersService, RegistrySyncService],
})
export class ServersModule {}
