import type { Response } from 'express';
import {
  applicationParamsSchema,
  applicantActionSchema,
} from '@repo/zod-validation/types';
import type { AuthenticatedRequest } from '@middleware/auth.middleware.js';
import { ApiResponse } from '@utils/ApiResponse.js';
import { asyncController } from '@utils/asyncController.js';
import { applicationActionService } from '@services/application.action.services.js';

export const applicationActionController = {
  getApplicants: asyncController(
    async (req: AuthenticatedRequest, res: Response) => {
      const { id: gigId } = applicationParamsSchema.parse({
        id: req.params.gigId,
      });

      const applicants = await applicationActionService.getGigApplicants(
        gigId,
        req.user.id
      );

      return ApiResponse.success(
        res,
        applicants,
        'Applicants fetched successfully'
      );
    }
  ),

  acceptApplicant: asyncController(
    async (req: AuthenticatedRequest, res: Response) => {
      const { gigId, applicationId } = applicantActionSchema.parse(req.body);

      const result = await applicationActionService.acceptApplicant({
        gigId,
        applicationId,
        userId: req.user.id,
      });

      return ApiResponse.success(
        res,
        result,
        'Applicant accepted successfully'
      );
    }
  ),

  rejectApplicant: asyncController(
    async (req: AuthenticatedRequest, res: Response) => {
      const { gigId, applicationId } = applicantActionSchema.parse(req.body);

      const result = await applicationActionService.rejectApplicant({
        gigId,
        applicationId,
        userId: req.user.id,
      });

      return ApiResponse.success(
        res,
        result,
        'Applicant rejected successfully'
      );
    }
  ),

  restoreApplicant: asyncController(
    async (req: AuthenticatedRequest, res: Response) => {
      const { gigId, applicationId } = applicantActionSchema.parse(req.body);

      const result = await applicationActionService.restoreApplicant({
        gigId,
        applicationId,
        userId: req.user.id,
      });

      return ApiResponse.success(
        res,
        result,
        'Applicant restored successfully'
      );
    }
  ),
};
