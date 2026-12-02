import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { CheckinController } from './checkin.controller';
import { CheckinService } from './checkin.service';
import { CheckinGuardia } from './entities/checkin-guardia.entity';
import { AdminTokenGuard } from './guards/admin-token.guard';

@Module({
  imports: [TypeOrmModule.forFeature([CheckinGuardia])],
  controllers: [CheckinController],
  providers: [CheckinService, AdminTokenGuard],
})
export class CheckinModule {}
