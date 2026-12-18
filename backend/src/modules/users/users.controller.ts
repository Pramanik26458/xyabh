import { Request, Response, NextFunction } from 'express';
import { usersService } from './users.service';
import { successResponse } from '../../utils/response';
import { Role } from '@prisma/client';

export class UsersController {
  async list(req: Request, res: Response, next: NextFunction) {
    try {
      const { role, search, page, limit } = req.query;
      const result = await usersService.listUsers({
        role: role as Role | undefined,
        search: search as string | undefined,
        page: page ? parseInt(page as string, 10) : undefined,
        limit: limit ? parseInt(limit as string, 10) : undefined,
      });

      return successResponse(res, result.users, 'Users retrieved', 200, result.meta);
    } catch (error) {
      next(error);
    }
  }

  async getById(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await usersService.getUserById(req.params.id as string);
      return successResponse(res, user, 'User retrieved', 200);
    } catch (error) {
      next(error);
    }
  }

  async updateRole(req: Request, res: Response, next: NextFunction) {
    try {
      const targetUserId = req.params.id as string;
      const { role } = req.body;
      const adminActorId = req.user!.id;

      const updated = await usersService.updateUserRole(targetUserId, role, adminActorId);
      return successResponse(
        res,
        updated,
        `User successfully ${role === Role.ADMIN ? 'promoted to Admin' : 'demoted to Employee'}`
      );
    } catch (error) {
      next(error);
    }
  }

  async updateStatus(req: Request, res: Response, next: NextFunction) {
    try {
      const targetUserId = req.params.id as string;
      const { isActive } = req.body;
      const adminActorId = req.user!.id;

      const updated = await usersService.updateUserStatus(targetUserId, isActive, adminActorId);
      return successResponse(
        res,
        updated,
        `User account successfully ${isActive ? 'activated' : 'deactivated'}`
      );
    } catch (error) {
      next(error);
    }
  }

  async create(req: Request, res: Response, next: NextFunction) {
    try {
      const adminActorId = req.user!.id;
      const user = await usersService.createEmployee(req.body, adminActorId);
      return successResponse(res, user, 'Employee created successfully', 201);
    } catch (error) {
      next(error);
    }
  }

  async delete(req: Request, res: Response, next: NextFunction) {
    try {
      const targetUserId = req.params.id as string;
      const adminActorId = req.user!.id;
      const deleted = await usersService.deleteUser(targetUserId, adminActorId);
      return successResponse(res, deleted, 'Employee removed successfully', 200);
    } catch (error) {
      next(error);
    }
  }
}

export const usersController = new UsersController();
