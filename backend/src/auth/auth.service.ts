import { Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';
import { Prisma, UserRole } from '@prisma/client';

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
  ) {}

  // 性别映射：前端中文 → Prisma 枚举
  private mapGender(gender?: string): 'MALE' | 'FEMALE' | 'OTHER' {
    const map: Record<string, 'MALE' | 'FEMALE' | 'OTHER'> = {
      '男': 'MALE', 'male': 'MALE', 'MALE': 'MALE',
      '女': 'FEMALE', 'female': 'FEMALE', 'FEMALE': 'FEMALE',
      '其他': 'OTHER', 'other': 'OTHER', 'OTHER': 'OTHER',
    };
    return map[gender ?? ''] ?? 'OTHER';
  }

  // 角色映射：前端小写 → Prisma 枚举
  private mapRole(role?: string): UserRole {
    const map: Record<string, UserRole> = {
      'student': UserRole.STUDENT, 'STUDENT': UserRole.STUDENT,
      'teacher': UserRole.TEACHER, 'TEACHER': UserRole.TEACHER,
      'admin': UserRole.ADMIN, 'ADMIN': UserRole.ADMIN,
    };
    return map[role ?? ''] ?? UserRole.STUDENT;
  }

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

    const mappedRole = this.mapRole(data.role as unknown as string);

    // 创建用户
    const user = await this.prisma.user.create({
      data: {
        name: data.name,
        studentId: data.studentId,
        email: data.email,
        gender: this.mapGender(data.gender),
        age: data.age || 0,
        avatar: data.avatar || '',
        role: mappedRole,
        teacherProfile: mappedRole === UserRole.TEACHER && data.teacherProfile
          ? (data.teacherProfile as Prisma.InputJsonValue)
          : Prisma.JsonNull,
        studentProfile: mappedRole === UserRole.STUDENT && data.studentProfile
          ? (data.studentProfile as Prisma.InputJsonValue)
          : Prisma.JsonNull,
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

  // 管理员修改密码
  async changePassword(userId: string, oldPassword: string, newPassword: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });

    if (!user || user.role !== UserRole.ADMIN) {
      throw new UnauthorizedException('仅管理员可修改密码');
    }
    if (!user.passwordHash) {
      throw new UnauthorizedException('当前账号未设置密码');
    }

    const isValid = await bcrypt.compare(oldPassword, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException('原密码错误');
    }

    if (newPassword.length < 6) {
      throw new UnauthorizedException('新密码至少 6 位');
    }

    const newHash = await bcrypt.hash(newPassword, 10);
    await this.prisma.user.update({
      where: { id: userId },
      data: { passwordHash: newHash },
    });

    return { success: true, message: '密码修改成功' };
  }

  // 验证 Token
  async validateUser(userId: string) {
    return this.prisma.user.findUnique({
      where: { id: userId },
    });
  }
}
