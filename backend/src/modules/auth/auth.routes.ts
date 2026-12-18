import { Router } from 'express';
import { authController } from './auth.controller';
import { validateRequest } from '../../middleware/validation.middleware';
import {
  registerSchema,
  verifyEmailSchema,
  resendVerificationSchema,
  loginSchema,
  changePasswordSchema,
} from './auth.schema';
import { authenticateJWT } from '../../middleware/auth.middleware';

const router = Router();

// Public company registration & verification routes
router.post('/register', validateRequest(registerSchema), authController.register);
router.post('/verify-email', validateRequest(verifyEmailSchema), authController.verifyEmail);
router.post('/verify-otp', validateRequest(verifyEmailSchema), authController.verifyLoginOtp);
router.post('/resend-verification', validateRequest(resendVerificationSchema), authController.resendVerification);
router.post('/resend-otp', validateRequest(resendVerificationSchema), authController.resendLoginOtp);

// Authentication & session management
router.post('/login', validateRequest(loginSchema), authController.login);
router.post('/refresh', authController.refresh);
router.post('/logout', authController.logout);
router.get('/me', authenticateJWT, authController.me);
router.post(
  '/change-password',
  authenticateJWT,
  validateRequest(changePasswordSchema),
  authController.changePassword
);

export default router;
