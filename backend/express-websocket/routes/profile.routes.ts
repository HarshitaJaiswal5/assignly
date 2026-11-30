import { Router } from 'express';
import { profileController } from '@controller/profile/profile.controller.js';
import { requireAuth } from '@middleware/auth.middleware.js';

const profileRouter = Router();

profileRouter.use('/', requireAuth);
profileRouter.get('/me', profileController.getMyProfile);
profileRouter.patch('/me', profileController.updateMyProfile);

export default profileRouter;