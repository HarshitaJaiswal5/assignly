import { Router } from 'express';
import { applicationController } from '@controller/application/application.controller.js';
import { requireAuth } from '@middleware/auth.middleware.js';
import { applicationActionController } from '@controller/application/action.controller.js';

const applicationRouter = Router();

applicationRouter.use('/', requireAuth);

applicationRouter.post('/:id/apply', applicationController.createApplication);

applicationRouter.get(
  '/:gigId/applications',
  applicationController.getApplications
);

applicationRouter.get(
  '/:gigId/applicants',
  applicationActionController.getApplicants
);

applicationRouter.patch(
  '/:gigId/accept',
  applicationActionController.acceptApplicant
);

applicationRouter.patch(
  '/:gigId/reject',
  applicationActionController.rejectApplicant
);

applicationRouter.patch(
  '/:gigId/restore',
  applicationActionController.restoreApplicant
);

applicationRouter.get('/active-work', applicationController.getActiveWork);

export { applicationRouter };
