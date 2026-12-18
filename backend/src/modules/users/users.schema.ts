import { z } from 'zod';
import { Role } from '@prisma/client';

export const updateRoleSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'User ID is required'),
  }),
  body: z.object({
    role: z.nativeEnum(Role, {
      errorMap: () => ({ message: "Role must be either 'EMPLOYEE' or 'ADMIN'" }),
    }),
  }),
});

export const updateStatusSchema = z.object({
  params: z.object({
    id: z.string().min(1, 'User ID is required'),
  }),
  body: z.object({
    isActive: z.boolean({
      required_error: 'isActive boolean flag is required',
    }),
  }),
});

export const createUserSchema = z.object({
  body: z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Valid email address required').toLowerCase().trim(),
    password: z.string().min(8, 'Password must be at least 8 characters'),
    role: z.nativeEnum(Role).default(Role.EMPLOYEE),
    jobTitle: z.string().default('Staff Solutions Architect'),
  }),
});

export type UpdateRoleInput = z.infer<typeof updateRoleSchema>['body'];
export type UpdateStatusInput = z.infer<typeof updateStatusSchema>['body'];
export type CreateUserInput = z.infer<typeof createUserSchema>['body'];
