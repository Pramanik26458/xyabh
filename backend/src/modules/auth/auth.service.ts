import crypto from 'crypto';
import { prisma } from '../../config/database';
import { comparePassword, hashPassword } from '../../utils/password';
import {
  generateAccessToken,
  generateRefreshTokenString,
  hashToken,
} from '../../utils/token';
import { AppError } from '../../utils/response';
import {
  LoginInput,
  ChangePasswordInput,
  RegisterInput,
  VerifyEmailInput,
  ResendVerificationInput,
} from './auth.schema';
import { Role, ActivityAction } from '@prisma/client';
import { emailService } from '../email/email.service';

function generateOtp(): string {
  return crypto.randomInt(100000, 1000000).toString();
}

function hashOtp(otp: string): string {
  return crypto.createHash('sha256').update(otp.trim()).digest('hex');
}

export class AuthService {
  /**
   * Register a new PostKaro user account.
   * Direct registration creates an active account. OTP is verified on Login.
   */
  async register(input: RegisterInput) {
    const email = input.email.trim().toLowerCase();

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      throw new AppError(
        'An account with this email address already exists. Please log in.',
        409,
        'EMAIL_ALREADY_REGISTERED'
      );
    }

    const passwordHash = await hashPassword(input.password);
    const targetUserName: string = input.name.trim();

    // Directly create active employee account
    const newUser = await prisma.user.create({
      data: {
        name: targetUserName,
        email,
        passwordHash,
        role: Role.EMPLOYEE,
        isActive: true,
        emailVerifiedAt: new Date(),
        jobTitle: 'Solutions Architect',
      },
    });

    // Activity log
    await prisma.activityLog.create({
      data: {
        actorId: newUser.id,
        action: ActivityAction.USER_REGISTER,
        targetType: 'User',
        targetId: newUser.id,
        description: `New employee registered with company email: ${email}. Account ready for login.`,
      },
    });

    return {
      message: 'Account registered successfully! Please sign in with your company credentials.',
      email,
      user: {
        id: newUser.id,
        name: newUser.name,
        email: newUser.email,
        role: newUser.role,
      },
    };
  }

  /**
   * Step 1 of Login: Validate credentials and dispatch 6-digit OTP to company email
   */
  async login(input: LoginInput) {
    const email = input.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    // Check account status
    if (!user.isActive) {
      throw new AppError(
        'This user account has been deactivated. Please contact an Administrator.',
        403,
        'ACCOUNT_DEACTIVATED'
      );
    }

    const isMatch = await comparePassword(input.password, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Invalid email or password.', 401, 'INVALID_CREDENTIALS');
    }

    // Generate 6-digit login OTP
    const otp = generateOtp();
    const otpHash = hashOtp(otp);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // Invalidate any existing unverified tokens for this user
    await prisma.emailVerificationToken.updateMany({
      where: { userId: user.id, verifiedAt: null },
      data: { expiresAt: new Date() },
    });

    // Persist hashed OTP token
    await prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        otpHash,
        expiresAt,
        attempts: 0,
      },
    });

    // Send OTP to company email
    await emailService.sendVerificationOtp(email, otp, user.name);

    return {
      requiresOtp: true,
      email: user.email,
      message: 'A 6-digit verification code has been dispatched to your company email.',
    };
  }

  /**
   * Step 2 of Login: Verify 6-digit OTP and issue JWT access token + refresh session
   */
  async verifyLoginOtp(input: VerifyEmailInput) {
    const email = input.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new AppError('Invalid or expired verification request.', 400, 'VERIFICATION_FAILED');
    }

    if (!user.isActive) {
      throw new AppError('This user account has been deactivated. Please contact an Administrator.', 403, 'ACCOUNT_DEACTIVATED');
    }

    const token = await prisma.emailVerificationToken.findFirst({
      where: {
        userId: user.id,
        verifiedAt: null,
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!token) {
      throw new AppError('No active login verification code found. Please sign in again.', 400, 'NO_PENDING_OTP');
    }

    if (token.expiresAt < new Date()) {
      throw new AppError('Verification code has expired. Please sign in or request a new code.', 400, 'OTP_EXPIRED');
    }

    if (token.attempts >= 5) {
      throw new AppError(
        'Too many failed attempts. This verification code has been invalidated for security. Please sign in again.',
        429,
        'OTP_MAX_ATTEMPTS_EXCEEDED'
      );
    }

    // Increment attempt counter in database
    await prisma.emailVerificationToken.update({
      where: { id: token.id },
      data: { attempts: { increment: 1 } },
    });

    const candidateHash = hashOtp(input.otp);
    if (candidateHash !== token.otpHash) {
      const remainingAttempts = Math.max(0, 4 - token.attempts);
      throw new AppError(
        `Invalid verification code. Please check your email and try again (${remainingAttempts} attempts remaining).`,
        400,
        'INVALID_OTP'
      );
    }

    // Code matches: mark token verified, ensure emailVerifiedAt is recorded
    await prisma.$transaction([
      prisma.emailVerificationToken.update({
        where: { id: token.id },
        data: { verifiedAt: new Date() },
      }),
      prisma.user.update({
        where: { id: user.id },
        data: {
          emailVerifiedAt: user.emailVerifiedAt || new Date(),
          isActive: true,
        },
      }),
    ]);

    // Issue fresh tokens
    const accessToken = generateAccessToken({
      sub: user.id,
      email: user.email,
      role: user.role,
      name: user.name,
    });

    const rawRefreshToken = generateRefreshTokenString();
    const tokenHash = hashToken(rawRefreshToken);
    const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000); // 7 days

    await prisma.refreshToken.create({
      data: {
        userId: user.id,
        tokenHash,
        expiresAt,
      },
    });

    // Record login activity
    await prisma.activityLog.create({
      data: {
        actorId: user.id,
        action: ActivityAction.USER_LOGIN,
        description: `User ${user.name} logged into the dashboard via OTP authentication`,
      },
    });

    return {
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
        jobTitle: user.jobTitle,
        avatarUrl: user.avatarUrl,
        emailVerifiedAt: user.emailVerifiedAt || new Date(),
      },
      accessToken,
      refreshToken: rawRefreshToken,
    };
  }

  /**
   * Resend a fresh login OTP to company email (60s cooldown enforced)
   */
  async resendLoginOtp(input: ResendVerificationInput) {
    const email = input.email.trim().toLowerCase();
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      // Do not reveal email existence
      return {
        message: 'If an account exists with this email address, a new verification code has been dispatched.',
      };
    }

    if (!user.isActive) {
      throw new AppError('This user account has been deactivated.', 403, 'ACCOUNT_DEACTIVATED');
    }

    // 60-second cooldown check from latest issued token
    const lastToken = await prisma.emailVerificationToken.findFirst({
      where: { userId: user.id },
      orderBy: { createdAt: 'desc' },
    });

    if (lastToken) {
      const elapsedMs = Date.now() - lastToken.createdAt.getTime();
      const COOLDOWN_MS = 60 * 1000;
      if (elapsedMs < COOLDOWN_MS) {
        const remainingSec = Math.ceil((COOLDOWN_MS - elapsedMs) / 1000);
        throw new AppError(
          `Please wait ${remainingSec} seconds before requesting another verification code.`,
          429,
          'RESEND_COOLDOWN'
        );
      }
    }

    // Expire any existing pending tokens
    await prisma.emailVerificationToken.updateMany({
      where: { userId: user.id, verifiedAt: null },
      data: { expiresAt: new Date() },
    });

    const otp = generateOtp();
    const otpHash = hashOtp(otp);
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000);

    await prisma.emailVerificationToken.create({
      data: {
        userId: user.id,
        otpHash,
        expiresAt,
        attempts: 0,
      },
    });

    await emailService.sendVerificationOtp(email, otp, user.name);

    return {
      message: 'A new 6-digit verification code has been sent to your company email address.',
      email,
    };
  }

  /**
   * Alias methods for backward compatibility
   */
  async verifyEmail(input: VerifyEmailInput) {
    return this.verifyLoginOtp(input);
  }

  async resendVerification(input: ResendVerificationInput) {
    return this.resendLoginOtp(input);
  }

  /**
   * Refresh token rotation: exchanges valid refresh token for new access & refresh tokens
   */
  async rotateRefreshToken(rawRefreshToken: string) {
    if (!rawRefreshToken) {
      throw new AppError('Refresh token required.', 401, 'UNAUTHORIZED');
    }

    const tokenHash = hashToken(rawRefreshToken);

    const existingToken = await prisma.refreshToken.findUnique({
      where: { tokenHash },
      include: { user: true },
    });

    if (!existingToken) {
      throw new AppError('Invalid refresh token.', 401, 'INVALID_REFRESH_TOKEN');
    }

    if (existingToken.revokedAt) {
      // Security: If a revoked token is used again, revoke all sessions for this user (token reuse / theft!)
      await prisma.refreshToken.updateMany({
        where: { userId: existingToken.userId },
        data: { revokedAt: new Date() },
      });
      throw new AppError(
        'Compromised refresh token detected. All sessions revoked for security.',
        401,
        'TOKEN_REUSE_DETECTED'
      );
    }

    if (existingToken.expiresAt < new Date()) {
      throw new AppError('Refresh token expired. Please log in again.', 401, 'REFRESH_TOKEN_EXPIRED');
    }

    if (!existingToken.user.emailVerifiedAt) {
      throw new AppError('User email is not verified.', 403, 'EMAIL_NOT_VERIFIED');
    }

    if (!existingToken.user.isActive) {
      throw new AppError('User account is deactivated.', 403, 'ACCOUNT_DEACTIVATED');
    }

    // Generate replacement tokens
    const newAccessToken = generateAccessToken({
      sub: existingToken.user.id,
      email: existingToken.user.email,
      role: existingToken.user.role,
      name: existingToken.user.name,
    });

    const newRawRefreshToken = generateRefreshTokenString();
    const newTokenHash = hashToken(newRawRefreshToken);

    // Invalidate old token and record replacement in an atomic transaction
    await prisma.$transaction([
      prisma.refreshToken.update({
        where: { id: existingToken.id },
        data: {
          revokedAt: new Date(),
          replacedByTokenHash: newTokenHash,
        },
      }),
      prisma.refreshToken.create({
        data: {
          userId: existingToken.userId,
          tokenHash: newTokenHash,
          expiresAt: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
        },
      }),
    ]);

    return {
      accessToken: newAccessToken,
      refreshToken: newRawRefreshToken,
      user: {
        id: existingToken.user.id,
        name: existingToken.user.name,
        email: existingToken.user.email,
        role: existingToken.user.role,
        jobTitle: existingToken.user.jobTitle,
        avatarUrl: existingToken.user.avatarUrl,
        emailVerifiedAt: existingToken.user.emailVerifiedAt,
      },
    };
  }

  /**
   * Logout user by revoking the presented refresh token
   */
  async logout(rawRefreshToken?: string) {
    if (rawRefreshToken) {
      const tokenHash = hashToken(rawRefreshToken);
      await prisma.refreshToken.updateMany({
        where: { tokenHash, revokedAt: null },
        data: { revokedAt: new Date() },
      });
    }
    return true;
  }

  /**
   * Change password for authenticated user
   */
  async changePassword(userId: string, input: ChangePasswordInput) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new AppError('User not found.', 404, 'NOT_FOUND');
    }

    const isMatch = await comparePassword(input.currentPassword, user.passwordHash);
    if (!isMatch) {
      throw new AppError('Current password is incorrect.', 400, 'INVALID_PASSWORD');
    }

    const newHash = await hashPassword(input.newPassword);

    await prisma.$transaction([
      prisma.user.update({
        where: { id: userId },
        data: { passwordHash: newHash },
      }),
      // Revoke all existing refresh tokens to force re-login on all devices
      prisma.refreshToken.updateMany({
        where: { userId, revokedAt: null },
        data: { revokedAt: new Date() },
      }),
      prisma.activityLog.create({
        data: {
          actorId: userId,
          action: ActivityAction.PASSWORD_CHANGED,
          description: `User ${user.name} changed their password`,
        },
      }),
    ]);

    return true;
  }

  /**
   * Retrieve current user profile
   */
  async getCurrentUser(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        jobTitle: true,
        avatarUrl: true,
        isActive: true,
        emailVerifiedAt: true,
        createdAt: true,
      },
    });

    if (!user) {
      throw new AppError('User not found.', 404, 'NOT_FOUND');
    }

    return user;
  }
}

export const authService = new AuthService();
