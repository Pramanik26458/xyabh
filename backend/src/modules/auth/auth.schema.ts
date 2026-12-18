import { z } from 'zod';

export const registerSchema = z.object({
  body: z
    .object({
      name: z
        .string()
        .trim()
        .min(2, 'Full name must be at least 2 characters long')
        .max(100, 'Full name cannot exceed 100 characters'),
      email: z
        .string()
        .email('Please provide a valid email address')
        .trim()
        .toLowerCase(),
      password: z
        .string()
        .min(8, 'Password must be at least 8 characters long')
        .max(128, 'Password cannot exceed 128 characters')
        .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
        .regex(/[0-9]/, 'Password must contain at least one number'),
      confirmPassword: z.string().min(1, 'Confirm password is required'),
      role: z.string().optional(),
    })
    .refine((data) => data.password === data.confirmPassword, {
      message: 'Passwords do not match',
      path: ['confirmPassword'],
    }),
});

export const verifyEmailSchema = z.object({
  body: z.object({
    email: z
      .string()
      .email('Please provide a valid email address')
      .trim()
      .toLowerCase(),
    otp: z
      .string()
      .trim()
      .regex(/^\d{6}$/, 'Verification code must be exactly 6 digits'),
  }),
});

export const verifyLoginOtpSchema = verifyEmailSchema;

export const resendVerificationSchema = z.object({
  body: z.object({
    email: z
      .string()
      .email('Please provide a valid email address')
      .trim()
      .toLowerCase(),
  }),
});

export const resendLoginOtpSchema = resendVerificationSchema;

export const loginSchema = z.object({
  body: z.object({
    email: z.string().email('Please provide a valid email address').trim().toLowerCase(),
    password: z.string().min(6, 'Password must be at least 6 characters long'),
  }),
});

export const changePasswordSchema = z.object({
  body: z.object({
    currentPassword: z.string().min(1, 'Current password is required'),
    newPassword: z
      .string()
      .min(8, 'New password must be at least 8 characters long')
      .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
      .regex(/[0-9]/, 'Password must contain at least one number'),
  }),
});

export type RegisterInput = z.infer<typeof registerSchema>['body'];
export type VerifyEmailInput = z.infer<typeof verifyEmailSchema>['body'];
export type ResendVerificationInput = z.infer<typeof resendVerificationSchema>['body'];
export type LoginInput = z.infer<typeof loginSchema>['body'];
export type ChangePasswordInput = z.infer<typeof changePasswordSchema>['body'];
