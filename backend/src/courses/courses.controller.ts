import { Controller, Get, Post, Put, Delete, Param, Body, Query, UseGuards, Request } from '@nestjs/common';
import { CoursesService } from './courses.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UserRole } from '@prisma/client';

@Controller('courses')
export class CoursesController {
  constructor(private coursesService: CoursesService) {}

  @Get()
  async getCourses(@Query() query: any) {
    return this.coursesService.findAll(query);
  }

  @Get(':id')
  async getCourse(@Param('id') id: string) {
    return this.coursesService.findOne(id);
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(UserRole.TEACHER, UserRole.ADMIN)
  async createCourse(@Request() req: any, @Body() data: any) {
    return this.coursesService.create(req.user.id, data);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  async updateCourse(@Param('id') id: string, @Request() req: any, @Body() data: any) {
    return this.coursesService.update(id, req.user.id, req.user.role, data);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard)
  async deleteCourse(@Param('id') id: string, @Request() req: any) {
    return this.coursesService.delete(id, req.user.id, req.user.role);
  }

  @Post(':id/publish')
  @UseGuards(JwtAuthGuard)
  async publishCourse(@Param('id') id: string, @Request() req: any) {
    return this.coursesService.publish(id, req.user.id, req.user.role);
  }

  @Get(':id/students')
  @UseGuards(JwtAuthGuard)
  async getCourseStudents(@Param('id') id: string) {
    return this.coursesService.getStudents(id);
  }
}
