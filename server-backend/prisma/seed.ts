import { PrismaClient, Role } from '@prisma/client';
import { PrismaPg } from '@prisma/adapter-pg';
import { Pool } from 'pg';
import * as bcrypt from 'bcrypt';
import * as dotenv from 'dotenv';

dotenv.config();

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  console.error('DATABASE_URL is not configured');
  process.exit(1);
}

const pool = new Pool({ connectionString: databaseUrl, max: 5 });
const adapter = new PrismaPg(pool);
const prisma = new PrismaClient({ adapter });

async function main() {
  const passwordHash = await bcrypt.hash('Admin123!', 12);

  const superAdmin = await prisma.user.upsert({
    where: { email: 'admin@clouddrive.com' },
    update: {},
    create: {
      email: 'admin@clouddrive.com',
      passwordHash,
      name: '系统管理员',
      role: Role.SUPER_ADMIN,
      department: 'IT',
    },
  });

  console.log('Seeded super admin:', superAdmin.email);

  const testUser = await prisma.user.upsert({
    where: { email: 'user@clouddrive.com' },
    update: {},
    create: {
      email: 'user@clouddrive.com',
      passwordHash,
      name: '测试用户',
      role: Role.USER,
      department: '产品部',
    },
  });

  console.log('Seeded test user:', testUser.email);

  // Create a root folder for the super admin
  const rootFolder = await prisma.file.upsert({
    where: { id: 'root-admin-folder' },
    update: {},
    create: {
      id: 'root-admin-folder',
      name: '我的文件',
      originalName: '我的文件',
      mimeType: 'folder',
      sizeBytes: 0,
      storagePath: '/',
      userId: superAdmin.id,
    },
  });

  console.log('Seeded root folder for admin');
  console.log('Seed completed!');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
    await pool.end();
  });
