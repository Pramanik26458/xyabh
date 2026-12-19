/**
 * Secure One-Time Root Admin CLI Bootstrap Script
 *
 * Usage:
 *   npx tsx scripts/bootstrap-admin.ts
 *
 * Environment variables used:
 *   BOOTSTRAP_ADMIN_NAME (default: "System Admin")
 *   BOOTSTRAP_ADMIN_EMAIL (default: "admin@postkaro.com")
 *   BOOTSTRAP_ADMIN_PASSWORD (default: "PostKaro_Admin_2026!Secure")
 */

import { prisma } from '../src/config/database';
import { hashPassword } from '../src/utils/password';
import { Role, ActivityAction } from '@prisma/client';

async function bootstrapRootAdmin() {
  console.log('--- PostKaro Admin Bootstrap CLI ---');

  const name = process.env.BOOTSTRAP_ADMIN_NAME || 'System Admin';
  const email = (process.env.BOOTSTRAP_ADMIN_EMAIL || 'admin@postkaro.com').toLowerCase().trim();
  const password = process.env.BOOTSTRAP_ADMIN_PASSWORD || 'PostKaro_Admin_2026!Secure';

  if (!email.endsWith('@postkaro.com')) {
    console.error('[x] Error: Root Administrator email must belong to company domain (@postkaro.com).');
    process.exit(1);
  }

  try {
    const existingAdmin = await prisma.user.findFirst({
      where: { role: Role.ADMIN },
    });

    if (existingAdmin) {
      console.log(`[!] Notice: An active administrator already exists (${existingAdmin.email}).`);
      console.log(`    Bootstrap skipped to prevent accidental credential overwrites.`);
      process.exit(0);
    }

    const passwordHash = await hashPassword(password);

    const newAdmin = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: Role.ADMIN,
        jobTitle: 'Chief Technology Officer',
        avatarUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face',
        isActive: true,
        emailVerifiedAt: new Date(),
      },
    });

    await prisma.activityLog.create({
      data: {
        actorId: newAdmin.id,
        action: ActivityAction.USER_REGISTER,
        targetType: 'User',
        targetId: newAdmin.id,
        description: `Initial root administrator bootstrapped: ${newAdmin.email}`,
      },
    });

    console.log(`[+] SUCCESS! Root Administrator created successfully.`);
    console.log(`    ID:       ${newAdmin.id}`);
    console.log(`    Name:     ${newAdmin.name}`);
    console.log(`    Email:    ${newAdmin.email}`);
    console.log(`    Role:     ${newAdmin.role}`);
    console.log(`    Password: ${password}`);
    console.log(`    Please keep these credentials secure and change password on initial login.`);
  } catch (error) {
    console.error('[x] Failed to bootstrap root admin:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

bootstrapRootAdmin();
