import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CategoriesService {
  constructor(private prisma: PrismaService) {}

  async findAll() {
    return this.prisma.category.findMany({
      orderBy: { order: 'asc' },
      include: {
        _count: {
          select: { courses: true },
        },
      },
    });
  }

  async findOne(id: string) {
    return this.prisma.category.findUnique({
      where: { id },
      include: {
        courses: {
          where: {
            status: 'PUBLISHED',
            visibility: 'PUBLIC',
          },
        },
      },
    });
  }

  async create(data: {
    name: string;
    slug: string;
    description?: string;
    icon?: string;
    color?: string;
    order?: number;
  }) {
    return this.prisma.category.create({
      data,
    });
  }

  async update(id: string, data: any) {
    return this.prisma.category.update({
      where: { id },
      data,
    });
  }

  async delete(id: string) {
    return this.prisma.category.delete({
      where: { id },
    });
  }
}
