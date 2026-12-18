import { prisma } from '../../config/database';
import { Role, ActivityAction } from '@prisma/client';
import { AppError } from '../../utils/response';
import { CreateUserInput } from './users.schema';
import { hashPassword } from '../../utils/password';

export class UsersService {
  /**
   * List all employees/users with pagination, search, and role filter
   */
  async listUsers(options: { role?: Role; search?: string; page?: number; limit?: number }) {
    const page = Math.max(1, options.page || 1);
    const limit = Math.max(1, Math.min(100, options.limit || 20));
    const skip = (page - 1) * limit;

    const where: any = {};
    if (options.role) {
      where.role = options.role;
    }
    if (options.search) {
      where.OR = [
        { name: { contains: options.search, mode: 'insensitive' } },
        { email: { contains: options.search, mode: 'insensitive' } },
        { jobTitle: { contains: options.search, mode: 'insensitive' } },
      ];
    }

    const [total, users] = await Promise.all([
      prisma.user.count({ where }),
      prisma.user.findMany({
        where,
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
          _count: {
            select: { authoredContent: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
    ]);

    return {
      users,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  /**
   * Get single user by ID
   */
  async getUserById(id: string) {
    const user = await prisma.user.findUnique({
      where: { id },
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
        updatedAt: true,
      },
    });

    if (!user) {
      throw new AppError('User not found.', 404, 'NOT_FOUND');
    }

    return user;
  }

  /**
   * Admin promotion & demotion (WhatsApp group-style management)
   * Safely promotes EMPLOYEE to ADMIN, or demotes ADMIN to EMPLOYEE with safeguards.
   */
  async updateUserRole(targetUserId: string, newRole: Role, adminActorId: string) {
    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
    });

    if (!targetUser) {
      throw new AppError('Target user not found.', 404, 'NOT_FOUND');
    }

    if (targetUser.role === newRole) {
      return targetUser; // Already has this role
    }

    // SAFEGUARD 1: Last active admin protection
    if (targetUser.role === Role.ADMIN && newRole === Role.EMPLOYEE) {
      const activeAdminCount = await prisma.user.count({
        where: {
          role: Role.ADMIN,
          isActive: true,
          id: { not: targetUserId },
        },
      });

      if (activeAdminCount < 1) {
        throw new AppError(
          'Cannot demote the last remaining active Administrator. The system must retain at least one active Admin.',
          400,
          'CANNOT_DEMOTE_LAST_ADMIN'
        );
      }
    }

    const action = newRole === Role.ADMIN ? ActivityAction.ROLE_PROMOTED : ActivityAction.ROLE_DEMOTED;
    const desc =
      newRole === Role.ADMIN
        ? `User ${targetUser.name} (${targetUser.email}) was promoted to ADMIN`
        : `User ${targetUser.name} (${targetUser.email}) was demoted to EMPLOYEE`;

    // Execute role update, token revocation on demotion, and audit log in a transaction
    const [updatedUser] = await prisma.$transaction([
      prisma.user.update({
        where: { id: targetUserId },
        data: { role: newRole },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          jobTitle: true,
          isActive: true,
        },
      }),
      // If demoted from admin, revoke refresh tokens so new privileges take effect immediately on token refresh
      ...(newRole === Role.EMPLOYEE
        ? [
            prisma.refreshToken.updateMany({
              where: { userId: targetUserId, revokedAt: null },
              data: { revokedAt: new Date() },
            }),
          ]
        : []),
      prisma.activityLog.create({
        data: {
          actorId: adminActorId,
          action,
          targetType: 'User',
          targetId: targetUserId,
          description: desc,
          metadata: {
            oldRole: targetUser.role,
            newRole,
          },
        },
      }),
    ]);

    return updatedUser;
  }

  /**
   * Activate or deactivate an employee account
   */
  async updateUserStatus(targetUserId: string, isActive: boolean, adminActorId: string) {
    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
    });

    if (!targetUser) {
      throw new AppError('Target user not found.', 404, 'NOT_FOUND');
    }

    // SAFEGUARD: Do not deactivate the last active admin!
    if (targetUser.role === Role.ADMIN && !isActive) {
      const activeAdminCount = await prisma.user.count({
        where: {
          role: Role.ADMIN,
          isActive: true,
          id: { not: targetUserId },
        },
      });

      if (activeAdminCount < 1) {
        throw new AppError(
          'Cannot deactivate the last remaining active Administrator.',
          400,
          'CANNOT_DEACTIVATE_LAST_ADMIN'
        );
      }
    }

    const action = isActive ? ActivityAction.USER_ACTIVATED : ActivityAction.USER_DEACTIVATED;

    const [updatedUser] = await prisma.$transaction([
      prisma.user.update({
        where: { id: targetUserId },
        data: { isActive },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          isActive: true,
        },
      }),
      // If deactivated, revoke all refresh tokens immediately
      ...(!isActive
        ? [
            prisma.refreshToken.updateMany({
              where: { userId: targetUserId, revokedAt: null },
              data: { revokedAt: new Date() },
            }),
          ]
        : []),
      prisma.activityLog.create({
        data: {
          actorId: adminActorId,
          action,
          targetType: 'User',
          targetId: targetUserId,
          description: `User ${targetUser.name} was ${isActive ? 'activated' : 'deactivated'}`,
        },
      }),
    ]);

    return updatedUser;
  }

  /**
   * Create an employee by Admin invitation
   */
  async createEmployee(input: CreateUserInput, adminActorId: string) {
    const existing = await prisma.user.findUnique({
      where: { email: input.email },
    });

    if (existing) {
      throw new AppError('A user with that email already exists.', 409, 'EMAIL_EXISTS');
    }

    const passwordHash = await hashPassword(input.password);

    const newUser = await prisma.$transaction(async (tx) => {
      const created = await tx.user.create({
        data: {
          name: input.name,
          email: input.email,
          passwordHash,
          role: input.role,
          jobTitle: input.jobTitle,
        },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          jobTitle: true,
          isActive: true,
          createdAt: true,
        },
      });

      await tx.activityLog.create({
        data: {
          actorId: adminActorId,
          action: ActivityAction.USER_REGISTER,
          targetType: 'User',
          targetId: created.id,
          description: `Admin created new employee account: ${created.name} (${created.email})`,
        },
      });

      return created;
    });

    return newUser;
  }

  /**
   * Permanently remove an employee who has left the organization.
   * Reassigns authored content, media, social accounts, and activity logs to the acting Admin
   * so no organization assets or audit history are lost.
   */
  async deleteUser(targetUserId: string, adminActorId: string) {
    if (targetUserId === adminActorId) {
      throw new AppError(
        'You cannot delete your own administrator account.',
        400,
        'CANNOT_DELETE_SELF'
      );
    }

    const targetUser = await prisma.user.findUnique({
      where: { id: targetUserId },
    });

    if (!targetUser) {
      throw new AppError('Target user not found.', 404, 'NOT_FOUND');
    }

    if (targetUser.role === Role.ADMIN) {
      const activeAdminCount = await prisma.user.count({
        where: {
          role: Role.ADMIN,
          isActive: true,
          id: { not: targetUserId },
        },
      });

      if (activeAdminCount < 1) {
        throw new AppError(
          'Cannot delete the last remaining active Administrator.',
          400,
          'CANNOT_DELETE_LAST_ADMIN'
        );
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.contentItem.updateMany({
        where: { authorId: targetUserId },
        data: { authorId: adminActorId },
      });

      await tx.mediaAsset.updateMany({
        where: { uploadedById: targetUserId },
        data: { uploadedById: adminActorId },
      });

      await tx.socialAccount.updateMany({
        where: { connectedById: targetUserId },
        data: { connectedById: adminActorId },
      });

      await tx.activityLog.updateMany({
        where: { actorId: targetUserId },
        data: { actorId: adminActorId },
      });

      await tx.user.delete({
        where: { id: targetUserId },
      });

      await tx.activityLog.create({
        data: {
          actorId: adminActorId,
          action: ActivityAction.USER_DEACTIVATED,
          targetType: 'User',
          targetId: targetUserId,
          description: `Employee ${targetUser.name} (${targetUser.email}) was permanently removed from the organization`,
        },
      });
    });

    return { id: targetUserId, email: targetUser.email };
  }
}

export const usersService = new UsersService();
