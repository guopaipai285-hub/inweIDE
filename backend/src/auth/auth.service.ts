import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { UserRole } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  // 学生/教师注册
  async register(data: {
    name: string;
    studentId: string;
    email?: string;
    gender?: string;
    age?: number;
    avatar?: string;
    role: UserRole;
    teacherProfile?: Record<string, unknown>;
    studentProfile?: Record<string, unknown>;
  }) {
    // 检查 studentId 是否已存在
    const existing = await this.prisma.user.findUnique({
      where: { studentId: data.studentId },
    });

    if (existing) {
      throw new UnauthorizedException('学号已被注册');
    }

    // 创建用户
    const user = await this.prisma.user.create({
      data: {
        name: data.name,
        studentId: data.studentId,
        email: data.email,
        gender: data.gender as any || 'OTHER',
        age: data.age || 0,
        avatar: data.avatar || '',
        role: data.role,
        teacherProfile: data.role === UserRole.TEACHER ? (data.teacherProfile ?? null) : null,
        studentProfile: data.role === UserRole.STUDENT ? (data.studentProfile ?? null) : null,
        lastLoginAt: new Date(),
      },
    });

    // 生成 JWT Token
    const token = this.jwtService.sign({
      sub: user.id,
      studentId: user.studentId,
      role: user.role,
    });

    return {
      user,
      token,
    };
  }

  // 学生/教师登录
  async login(studentId: string) {
    const user = await this.prisma.user.findUnique({
      where: { studentId },
    });

    if (!user) {
      throw new UnauthorizedException('用户不存在');
    }

    // 更新最后登录时间
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // 生成 JWT Token
    const token = this.jwtService.sign({
      sub: user.id,
      studentId: user.studentId,
      role: user.role,
    });

    return {
      user,
      token,
    };
  }

  // 管理员登录（密码验证）
  async adminLogin(username: string, password: string) {
    const user = await this.prisma.user.findFirst({
      where: {
        name: username,
        role: UserRole.ADMIN,
      },
    });

    if (!user || !user.passwordHash) {
      throw new UnauthorizedException('管理员账号不存在');
    }

    // 验证密码
    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException('密码错误');
    }

    // 更新最后登录时间
    await this.prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    // 生成 JWT Token
    const token = this.jwtService.sign({
      sub: user.id,
      studentId: user.studentId,
      role: user.role,
    });

    return {
      user,
      token,
    };
  }

  // 验证 Token
  async validateUser(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
    });
  }
}
