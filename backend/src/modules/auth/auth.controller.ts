import { Request, Response, NextFunction } from 'express';
import { authService } from './auth.service';
import { successResponse } from '../../utils/response';
import { REFRESH_COOKIE_NAME, REFRESH_COOKIE_MAX_AGE_MS } from '../../config/constants';

const setRefreshCookie = (res: Response, token: string) => {
  res.cookie(REFRESH_COOKIE_NAME, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    maxAge: REFRESH_COOKIE_MAX_AGE_MS,
    path: '/',
  });
};

const clearRefreshCookie = (res: Response) => {
  res.clearCookie(REFRESH_COOKIE_NAME, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
  });
};

export class AuthController {
  async register(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.register(req.body);
      return successResponse(
        res,
        { email: result.email },
        result.message,
        201
      );
    } catch (error) {
      next(error);
    }
  }

  async login(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.login(req.body);
      return successResponse(
        res,
        {
          requiresOtp: result.requiresOtp,
          email: result.email,
        },
        result.message,
        200
      );
    } catch (error) {
      next(error);
    }
  }

  async verifyLoginOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.verifyLoginOtp(req.body);
      setRefreshCookie(res, result.refreshToken);

      return successResponse(
        res,
        {
          user: result.user,
          accessToken: result.accessToken,
        },
        'Authentication successful',
        200
      );
    } catch (error) {
      next(error);
    }
  }

  async verifyEmail(req: Request, res: Response, next: NextFunction) {
    return this.verifyLoginOtp(req, res, next);
  }

  async resendLoginOtp(req: Request, res: Response, next: NextFunction) {
    try {
      const result = await authService.resendLoginOtp(req.body);
      const data = 'email' in result ? { email: result.email } : null;
      return successResponse(
        res,
        data,
        result.message,
        200
      );
    } catch (error) {
      next(error);
    }
  }

  async resendVerification(req: Request, res: Response, next: NextFunction) {
    return this.resendLoginOtp(req, res, next);
  }

  async refresh(req: Request, res: Response, next: NextFunction) {
    try {
      const rawRefreshToken = req.cookies[REFRESH_COOKIE_NAME] || req.body.refreshToken;
      const result = await authService.rotateRefreshToken(rawRefreshToken);
      setRefreshCookie(res, result.refreshToken);

      return successResponse(
        res,
        {
          accessToken: result.accessToken,
          user: result.user,
        },
        'Token rotated successfully',
        200
      );
    } catch (error) {
      next(error);
    }
  }

  async logout(req: Request, res: Response, next: NextFunction) {
    try {
      const rawRefreshToken = req.cookies[REFRESH_COOKIE_NAME] || req.body.refreshToken;
      await authService.logout(rawRefreshToken);
      clearRefreshCookie(res);

      return successResponse(res, null, 'Logged out successfully', 200);
    } catch (error) {
      next(error);
    }
  }

  async me(req: Request, res: Response, next: NextFunction) {
    try {
      const user = await authService.getCurrentUser(req.user!.id);
      return successResponse(res, user, 'Profile retrieved', 200);
    } catch (error) {
      next(error);
    }
  }

  async changePassword(req: Request, res: Response, next: NextFunction) {
    try {
      await authService.changePassword(req.user!.id, req.body);
      clearRefreshCookie(res);

      return successResponse(
        res,
        null,
        'Password changed successfully. Please log in with your new password.',
        200
      );
    } catch (error) {
      next(error);
    }
  }
}

export const authController = new AuthController();
