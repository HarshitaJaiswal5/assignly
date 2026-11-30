import type { Response } from 'express';
import type { AuthenticatedRequest } from '@middleware/auth.middleware.js';
import { profileService } from '@services/profile.services.js';
import { updateProfileSchema } from '@repo/zod-validation/types';
import { ApiResponse } from '@utils/ApiResponse.js';
import { asyncController } from '@utils/asyncController.js';

export const profileController = {
  getMyProfile: asyncController(
    async (req: AuthenticatedRequest, res: Response) => {
      const profile = await profileService.getMyProfile(
        req.user.id
      );

      return ApiResponse.success(
        res,
        profile,
        'Profile fetched successfully'
      );
    }
  ),

  updateMyProfile: asyncController(
    async (req: AuthenticatedRequest, res: Response) => {
      const data = updateProfileSchema.parse(req.body);

      const profile = await profileService.updateMyProfile(
        req.user.id,
        data
      );

      return ApiResponse.success(
        res,
        profile,
        'Profile updated successfully'
      );
    }
  ),
};