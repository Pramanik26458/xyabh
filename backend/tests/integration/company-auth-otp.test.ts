import request from 'supertest';
import { createApp } from '../../src/app';
import { prisma } from '../../src/config/database';
import { emailService } from '../../src/modules/email/email.service';
import { generateAccessToken } from '../../src/utils/token';
import { hashPassword } from '../../src/utils/password';
import { Role } from '@prisma/client';

const app = createApp();

describe('MHTECHIN Company Registration, Email OTP Verification & Role Management Integration Tests', () => {
  const runTag = `auth_${Date.now()}_${Math.floor(Math.random() * 1000)}`;

  const createdUserIds: string[] = [];
  let rootAdmin: { id: string; name: string; email: string; role: Role };
  let adminToken: string;

  beforeAll(async () => {
    // 1. Verify live PostgreSQL connection
    await prisma.$queryRaw`SELECT 1 as live_check`;

    // 2. Create an admin user for admin endpoints tests
    const adminEmail = `admin_${runTag}@mhtechin.com`;
    const passwordHash = await hashPassword('MHTECHIN_Admin_2026!Secure');
    const admin = await prisma.user.create({
      data: {
        name: `Admin (${runTag})`,
        email: adminEmail,
        passwordHash,
        role: Role.ADMIN,
        jobTitle: 'VP Engineering',
        isActive: true,
        emailVerifiedAt: new Date(),
      },
    });
    createdUserIds.push(admin.id);
    rootAdmin = { id: admin.id, name: admin.name, email: admin.email, role: admin.role };
    adminToken = generateAccessToken({
      sub: admin.id,
      email: admin.email,
      role: Role.ADMIN,
      name: admin.name,
    });
  });

  afterAll(async () => {
    // Cleanup created test records
    const cleanIds = createdUserIds.filter((id): id is string => typeof id === 'string' && id.length > 0);
    if (cleanIds.length > 0) {
      await prisma.emailVerificationToken.deleteMany({
        where: { userId: { in: cleanIds } },
      });
      await prisma.activityLog.deleteMany({
        where: { actorId: { in: cleanIds } },
      });
      await prisma.refreshToken.deleteMany({
        where: { userId: { in: cleanIds } },
      });
      await prisma.user.deleteMany({
        where: { id: { in: cleanIds } },
      });
    }
  });

  describe('1. Company Domain Registration Restrictions', () => {
    it('should reject registration with personal Gmail domain with 422', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Jane Doe',
          email: 'jane.doe@gmail.com',
          password: 'Password123!Secure',
          confirmPassword: 'Password123!Secure',
        });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });

    it('should reject registration with Yahoo or Outlook domain with 422', async () => {
      const resYahoo = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Jane Doe',
          email: 'jane.doe@yahoo.com',
          password: 'Password123!Secure',
          confirmPassword: 'Password123!Secure',
        });
      expect(resYahoo.status).toBe(422);

      const resOutlook = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Jane Doe',
          email: 'jane.doe@outlook.com',
          password: 'Password123!Secure',
          confirmPassword: 'Password123!Secure',
        });
      expect(resOutlook.status).toBe(422);
    });

    it('should reject registration when password and confirmPassword do not match with 422', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Mismatched User',
          email: `mismatch_${runTag}@mhtechin.com`,
          password: 'Password123!Secure',
          confirmPassword: 'DifferentPassword!1',
        });

      expect(res.status).toBe(422);
      expect(res.body.success).toBe(false);
    });

    it('should successfully register a valid @mhtechin.com email directly as active EMPLOYEE without registration OTP', async () => {
      const targetEmail = `new_emp_${runTag}@mhtechin.com`;
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'New Company Employee',
          email: targetEmail,
          password: 'MHTECHIN_Emp_2026!Secure',
          confirmPassword: 'MHTECHIN_Emp_2026!Secure',
          role: 'ADMIN', // Injection attempt: must be ignored/enforced to EMPLOYEE
        });

      expect(res.status).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.email).toBe(targetEmail.toLowerCase());

      const dbUser = await prisma.user.findUnique({ where: { email: targetEmail.toLowerCase() } });
      expect(dbUser).toBeDefined();
      expect(dbUser!.role).toBe(Role.EMPLOYEE);
      expect(dbUser!.isActive).toBe(true);
      expect(dbUser!.emailVerifiedAt).not.toBeNull();
      createdUserIds.push(dbUser!.id);
    });
  });

  describe('2. Login Credentials Validation & OTP Dispatch', () => {
    const testEmail = `login_target_${runTag}@mhtechin.com`;
    const password = 'TargetPass_2026!Secure';
    let targetUser: any;

    beforeAll(async () => {
      await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Login Target',
          email: testEmail,
          password,
          confirmPassword: password,
        });

      targetUser = await prisma.user.findUnique({ where: { email: testEmail } });
      if (targetUser) createdUserIds.push(targetUser.id);
    });

    it('should reject login with invalid credentials with 401', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: testEmail,
          password: 'WrongPassword123!',
        });

      expect(res.status).toBe(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('INVALID_CREDENTIALS');
    });

    it('should dispatch 6-digit OTP on valid credentials and return requiresOtp: true', async () => {
      const res = await request(app)
        .post('/api/v1/auth/login')
        .send({
          email: testEmail,
          password,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.requiresOtp).toBe(true);
      expect(res.body.data.email).toBe(testEmail);

      // Verify OTP token was generated in database
      const dbTokens = await prisma.emailVerificationToken.findMany({
        where: { userId: targetUser.id },
      });
      expect(dbTokens.length).toBeGreaterThanOrEqual(1);
      expect(dbTokens[0].otpHash).toBeDefined();
      expect(dbTokens[0].otpHash).not.toBe('123456'); // Never stored plaintext
    });
  });

  describe('3. Login OTP Verification & Session Issuance', () => {
    const testEmail = `otp_target_${runTag}@mhtechin.com`;
    const password = 'TargetPass_2026!Secure';
    let targetUser: any;

    beforeAll(async () => {
      await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'OTP Target',
          email: testEmail,
          password,
          confirmPassword: password,
        });

      targetUser = await prisma.user.findUnique({ where: { email: testEmail } });
      if (targetUser) createdUserIds.push(targetUser.id);

      // Trigger login to send OTP
      await request(app)
        .post('/api/v1/auth/login')
        .send({ email: testEmail, password });
    });

    it('should reject incorrect login OTP with 400', async () => {
      const res = await request(app)
        .post('/api/v1/auth/verify-otp')
        .send({
          email: testEmail,
          otp: '000000',
        });

      expect(res.status).toBe(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error.code).toBe('INVALID_OTP');
    });

    it('should reject verification when OTP is not 6 digits with 422', async () => {
      const res = await request(app)
        .post('/api/v1/auth/verify-otp')
        .send({
          email: testEmail,
          otp: '123',
        });

      expect(res.status).toBe(422);
    });

    it('should authenticate user and return access token when correct OTP is supplied', async () => {
      const sentOtp = emailService.getLastSentOtp(testEmail);
      expect(sentOtp).toBeDefined();
      expect(sentOtp!.length).toBe(6);

      const res = await request(app)
        .post('/api/v1/auth/verify-otp')
        .send({
          email: testEmail,
          otp: sentOtp!,
        });

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accessToken).toBeDefined();
      expect(res.body.data.user.email).toBe(testEmail);
    });

    it('should reject duplicate registration of an existing email with 409', async () => {
      const res = await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Duplicate Registrant',
          email: testEmail,
          password: 'AnotherPassword!1',
          confirmPassword: 'AnotherPassword!1',
        });

      expect(res.status).toBe(409);
      expect(res.body.error.code).toBe('EMAIL_ALREADY_REGISTERED');
    });
  });

  describe('4. Resend Login OTP & Cooldown Enforcement', () => {
    const resendEmail = `resend_test_${runTag}@mhtechin.com`;
    const password = 'ResendPassword!123';

    beforeAll(async () => {
      await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Resend Tester',
          email: resendEmail,
          password,
          confirmPassword: password,
        });
      const dbUser = await prisma.user.findUnique({ where: { email: resendEmail } });
      if (dbUser) createdUserIds.push(dbUser.id);

      // Trigger login to issue first OTP
      await request(app)
        .post('/api/v1/auth/login')
        .send({ email: resendEmail, password });
    });

    it('should reject resend request within 60 second cooldown with 429', async () => {
      // Immediate resend right after login OTP dispatch
      const res = await request(app)
        .post('/api/v1/auth/resend-otp')
        .send({ email: resendEmail });

      expect(res.status).toBe(429);
      expect(res.body.error.code).toBe('RESEND_COOLDOWN');
    });
  });

  describe('5. Admin Role Management & Safeguards', () => {
    let employeeUser: any;
    let employeeToken: string;

    beforeAll(async () => {
      const email = `manageable_emp_${runTag}@mhtechin.com`;
      await request(app)
        .post('/api/v1/auth/register')
        .send({
          name: 'Manageable Employee',
          email,
          password: 'ManageablePass!123',
          confirmPassword: 'ManageablePass!123',
        });

      const otp = emailService.getLastSentOtp(email);
      await request(app)
        .post('/api/v1/auth/verify-email')
        .send({ email, otp: otp! });

      employeeUser = await prisma.user.findUnique({ where: { email } });
      if (employeeUser) {
        createdUserIds.push(employeeUser.id);
        employeeToken = generateAccessToken({
          sub: employeeUser.id,
          email: employeeUser.email,
          role: Role.EMPLOYEE,
          name: employeeUser.name,
        });
      }
    });

    it('should reject non-admin from accessing employee list with 403', async () => {
      const res = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${employeeToken}`);

      expect(res.status).toBe(403);
    });

    it('should allow admin to list all users and employees', async () => {
      const res = await request(app)
        .get('/api/v1/users')
        .set('Authorization', `Bearer ${adminToken}`);

      expect(res.status).toBe(200);
      expect(res.body.success).toBe(true);
      expect(Array.isArray(res.body.data)).toBe(true);
    });

    it('should allow admin to promote employee to ADMIN', async () => {
      const res = await request(app)
        .patch(`/api/v1/users/${employeeUser.id}/role`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ role: Role.ADMIN });

      expect(res.status).toBe(200);
      expect(res.body.data.role).toBe(Role.ADMIN);

      const updated = await prisma.user.findUnique({ where: { id: employeeUser.id } });
      expect(updated!.role).toBe(Role.ADMIN);
    });

    it('should allow admin to demote promoted admin back to EMPLOYEE', async () => {
      const res = await request(app)
        .patch(`/api/v1/users/${employeeUser.id}/role`)
        .set('Authorization', `Bearer ${adminToken}`)
        .send({ role: Role.EMPLOYEE });

      expect(res.status).toBe(200);
      expect(res.body.data.role).toBe(Role.EMPLOYEE);
    });

    it('should protect last active administrator from demotion', async () => {
      // Temporarily mark all other admins as inactive to ensure rootAdmin is the sole active admin
      const otherAdmins = await prisma.user.findMany({
        where: {
          role: Role.ADMIN,
          isActive: true,
          id: { not: rootAdmin.id },
        },
      });

      if (otherAdmins.length > 0) {
        await prisma.user.updateMany({
          where: { id: { in: otherAdmins.map((a) => a.id) } },
          data: { isActive: false },
        });
      }

      try {
        const res = await request(app)
          .patch(`/api/v1/users/${rootAdmin.id}/role`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ role: Role.EMPLOYEE });

        expect(res.status).toBe(400);
        expect(res.body.error.code).toBe('CANNOT_DEMOTE_LAST_ADMIN');
      } finally {
        // Restore active status
        if (otherAdmins.length > 0) {
          await prisma.user.updateMany({
            where: { id: { in: otherAdmins.map((a) => a.id) } },
            data: { isActive: true },
          });
        }
      }
    });

    it('should protect last active administrator from deactivation', async () => {
      // Temporarily mark all other admins as inactive to ensure rootAdmin is the sole active admin
      const otherAdmins = await prisma.user.findMany({
        where: {
          role: Role.ADMIN,
          isActive: true,
          id: { not: rootAdmin.id },
        },
      });

      if (otherAdmins.length > 0) {
        await prisma.user.updateMany({
          where: { id: { in: otherAdmins.map((a) => a.id) } },
          data: { isActive: false },
        });
      }

      try {
        const res = await request(app)
          .patch(`/api/v1/users/${rootAdmin.id}/status`)
          .set('Authorization', `Bearer ${adminToken}`)
          .send({ isActive: false });

        expect(res.status).toBe(400);
        expect(res.body.error.code).toBe('CANNOT_DEACTIVATE_LAST_ADMIN');
      } finally {
        // Restore active status
        if (otherAdmins.length > 0) {
          await prisma.user.updateMany({
            where: { id: { in: otherAdmins.map((a) => a.id) } },
            data: { isActive: true },
          });
        }
      }
    });
  });
});
