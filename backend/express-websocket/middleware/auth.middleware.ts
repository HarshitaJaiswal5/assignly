import type { NextFunction, Request, Response } from 'express';

import { AuthService, type AuthenticatedUser } from '@repo/auth-service';

import { UnauthorizedError } from '@utils/ApiError.js';

export interface AuthenticatedRequest extends Request {
  user: AuthenticatedUser;
}

const authService = new AuthService();

export const requireAuth = async (
  req: Request,
  _res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const sessionToken =
      req.cookies?.['authjs.session-token'] ??
      req.cookies?.['__Secure-authjs.session-token'];

    if (!sessionToken) {
      throw new UnauthorizedError('Authentication required');
    }
    console.log('Request origin:', req.headers.origin);
    console.log('Cookie names:', Object.keys(req.cookies ?? {}));
    console.log('Session token available:', Boolean(sessionToken));
    const user = await authService.getAuthenticatedUser(sessionToken);

    if (!user) {
      throw new UnauthorizedError('Invalid or expired session');
    }

    req.user = user;

    next();
  } catch (error) {
    next(error);
  }
};
