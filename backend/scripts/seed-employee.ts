import { prisma } from '../src/config/database';
import { hashPassword } from '../src/utils/password';
import { Role, ActivityAction } from '@prisma/client';

async function seedEmployee() {
  const email = 'alex@mhtechin.com';
  const name = 'Alex Vance';
  const password = 'MHTECHIN_Employee_2026!Secure';

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    console.log(`[!] Employee already exists: ${existing.email}`);
    process.exit(0);
  }

  const passwordHash = await hashPassword(password);
  const employee = await prisma.user.create({
    data: {
      name,
      email,
      passwordHash,
      role: Role.EMPLOYEE,
      jobTitle: 'Staff Solutions Architect',
      avatarUrl: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&h=100&fit=crop&crop=face',
      isActive: true,
    },
  });

  await prisma.activityLog.create({
    data: {
      actorId: employee.id,
      action: ActivityAction.USER_REGISTER,
      targetType: 'User',
      targetId: employee.id,
      description: `Default employee seeded: ${employee.email}`,
    },
  });

  console.log('[+] Employee user seeded:');
  console.log(`    Email: ${employee.email}`);
  console.log(`    Password: ${password}`);
  console.log(`    Role: ${employee.role}`);
}

seedEmployee()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
