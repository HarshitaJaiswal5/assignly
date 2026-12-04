import { Request, Response } from 'express';
import { ApiResponse } from '@utils/ApiResponse.js';
import { asyncController } from '@utils/asyncController.js';
import { dashboardLimitSchema } from '@repo/zod-validation/types';
import { dashboardServices } from '@services/dashboard.services.js';

export const dashboardController = {
  getStats: asyncController(async (req: Request, res: Response) => {
    const stats = await dashboardServices.getStats(req.user.id);
    return ApiResponse.success(
      res,
      stats,
      'Dashboard stats fetched successfully'
    );
  }),

  getInProgress: asyncController(async (req: Request, res: Response) => {
    const { limit } = dashboardLimitSchema.parse(req.query);
    const work = await dashboardServices.getInProgress(req.user!.id, limit);
    return ApiResponse.success(
      res,
      work,
      'In-progress work fetched successfully'
    );
  }),

  getOverview: asyncController(async (req: Request, res: Response) => {
    const data = await dashboardServices.getOverview(req.user.id);
    return ApiResponse.success(res, data, 'Dashboard fetched successfully');
  }),

  getWeeklyStats: asyncController(async (req: Request, res: Response) => {
    const stats = await dashboardServices.getWeeklyStats(req.user.id);
    return ApiResponse.success(
      res,
      stats,
      'Weekly dashboard stats fetched successfully'
    );
  }),
};
