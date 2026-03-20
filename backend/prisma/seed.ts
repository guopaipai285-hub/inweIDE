import { PrismaClient } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import * as bcrypt from 'bcrypt';
import 'dotenv/config';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL! });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log('🌱 开始初始化数据库...');

  // 1. 创建默认管理员账号
  const adminPasswordHash = await bcrypt.hash('admin123', 10);

  const admin = await prisma.user.upsert({
    where: { studentId: 'admin' },
    update: {},
    create: {
      name: '狮子乖乖',
      studentId: 'admin',
      email: 'admin@futureide.com',
      gender: 'OTHER',
      age: 0,
      avatar: '',
      role: 'ADMIN',
      passwordHash: adminPasswordHash,
    },
  });

  console.log('✅ 管理员账号已创建:', admin.name);

  // 2. 创建默认分类
  const categories = [
    {
      name: '项目式学习',
      slug: 'project-based-learning',
      description: '通过实际项目学习 STEAM 知识',
      icon: '🎯',
      color: '#3B82F6',
      order: 1,
    },
    {
      name: '理论课程',
      slug: 'theory-courses',
      description: '系统化的理论知识学习',
      icon: '📚',
      color: '#10B981',
      order: 2,
    },
    {
      name: '校园课程',
      slug: 'campus-courses',
      description: '学校定制课程',
      icon: '🏫',
      color: '#F59E0B',
      order: 3,
    },
    {
      name: '创意工坊',
      slug: 'creative-workshop',
      description: '创意设计与制作',
      icon: '🎨',
      color: '#EF4444',
      order: 4,
    },
  ];

  for (const category of categories) {
    const created = await prisma.category.upsert({
      where: { slug: category.slug },
      update: {},
      create: category,
    });
    console.log('✅ 分类已创建:', created.name);
  }

  console.log('🎉 数据库初始化完成！');
  console.log('\n管理员登录信息:');
  console.log('  用户名: 狮子乖乖');
  console.log('  密码: admin123');
}

main()
  .catch((e) => {
    console.error('❌ 初始化失败:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
