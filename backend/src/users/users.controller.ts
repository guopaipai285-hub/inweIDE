import { Controller, Get, Put, Param, Body, UseGuards, Request, ForbiddenException } from '@nestjs/common';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { UserRole } from '@prisma/client';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private usersService: UsersService) {}

  private assertSelfOrAdmin(reqUser: any, targetId: string) {
    if (reqUser.id !== targetId && reqUser.role !== UserRole.ADMIN) {
      throw new ForbiddenException('无权访问其他用户数据');
    }
  }

  @Get('teacher-dashboard')
  async getTeacherDashboard(@Request() req: any) {
    return this.usersService.getTeacherDashboard(req.user.id);
  }

  @Put('teacher-dashboard')
  async updateTeacherDashboard(@Request() req: any, @Body() data: any) {
    return this.usersService.updateTeacherDashboard(req.user.id, data);
  }

  @Get(':id')
  async getUser(@Param('id') id: string, @Request() req: any) {
    this.assertSelfOrAdmin(req.user, id);
    return this.usersService.findOne(id);
  }

  @Put(':id')
  async updateUser(@Param('id') id: string, @Body() data: any, @Request() req: any) {
    this.assertSelfOrAdmin(req.user, id);
    return this.usersService.update(id, data);
  }

  @Get(':id/stats')
  async getUserStats(@Param('id') id: string, @Request() req: any) {
    this.assertSelfOrAdmin(req.user, id);
    return this.usersService.getUserStats(id);
  }
}
