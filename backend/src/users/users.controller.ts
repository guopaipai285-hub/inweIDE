import { Controller, Get, Put, Param, Body, UseGuards, Request } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('teacher-dashboard')
  async getTeacherDashboard(@Request() req: any) {
    return this.usersService.getTeacherDashboard(req.user.id);
  }

  @Put('teacher-dashboard')
  async updateTeacherDashboard(@Request() req: any, @Body() data: any) {
    return this.usersService.updateTeacherDashboard(req.user.id, data);
  }

  @Get(':id')
  async getUser(@Param('id') id: string) {
    return this.usersService.findOne(id);
  }

  @Put(':id')
  async updateUser(@Param('id') id: string, @Body() data: any) {
    return this.usersService.update(id, data);
  }

  @Get(':id/stats')
  async getUserStats(@Param('id') id: string) {
    return this.usersService.getUserStats(id);
  }
}
