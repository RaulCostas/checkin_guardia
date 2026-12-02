import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { CheckinService } from './checkin.service';
import { CreateCheckinDto } from './dto/create-checkin.dto';
import { CheckinGuardia } from './entities/checkin-guardia.entity';
import { AdminTokenGuard } from './guards/admin-token.guard';

@Controller('checkin')
export class CheckinController {
  constructor(private readonly checkinService: CheckinService) {}

  @Post()
  async create(@Body() dto: CreateCheckinDto): Promise<CheckinGuardia> {
    return this.checkinService.create(dto);
  }

  @Get()
  @UseGuards(AdminTokenGuard)
  async findAll(): Promise<CheckinGuardia[]> {
    return this.checkinService.findAll();
  }
}
