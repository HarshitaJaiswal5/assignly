import { Router } from 'express';
import { requireAuth } from '@middleware/auth.middleware.js';
import { dashboardController } from '@controller/dashboard/dashboard.controller.js';

const dashboardRouter = Router();

dashboardRouter.use(requireAuth);

dashboardRouter.get('/', dashboardController.getOverview); // stats + inProgress + latest
dashboardRouter.get('/stats', dashboardController.getStats);
dashboardRouter.get('/in-progress', dashboardController.getInProgress);
dashboardRouter.get('/weekly', dashboardController.getWeeklyStats);

export default dashboardRouter;