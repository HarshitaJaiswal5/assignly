import type { Response } from 'express';

import {
  applicationParamsSchema,
  createApplicationSchema,
} from '@repo/zod-validation/types';

import type { AuthenticatedRequest } from '@middleware/auth.middleware.js';
import { applicationService } from '@services/application.services.js';
import { ApiResponse } from '@utils/ApiResponse.js';
import { asyncController } from '@utils/asyncController.js';
import { ApiError } from '@utils/ApiError.js';

export const applicationController = {
  createApplication: asyncController(
    async (req: AuthenticatedRequest, res: Response) => {
      const { id: gigId } = applicationParamsSchema.parse(req.params);
      const { negotiatedPrice } = createApplicationSchema.parse(req.body);

      const application = await applicationService.createApplication({
        gigId,
        userId: req.user.id,
        negotiatedPrice,
      });

      return ApiResponse.created(
        res,
        application,
        'Application submitted successfully'
      );
    }
  ),

  getApplications: asyncController(
    async (req: AuthenticatedRequest, res: Response) => {
      const { gigId } = req.params;

      if (!gigId || typeof gigId !== 'string') {
        throw new ApiError(400, 'Invalid assignment ID');
      }

      const applications = await applicationService.getGigApplicants(
        gigId,
        req.user.id
      );

      return ApiResponse.success(
        res,
        applications,
        'Applications fetched successfully'
      );
    }
  ),

  getActiveWork: asyncController(
    async (req: AuthenticatedRequest, res: Response) => {
      const activeWork = await applicationService.getActiveWork(req.user.id);

      return ApiResponse.success(
        res,
        activeWork,
        'Active work fetched successfully'
      );
    }
  ),
};
