import { gigController } from "@controller/assignment/assignment.controller.js";
import { requireAuth } from "@middleware/auth.middleware.js";
import { Router } from "express";

const assignmentRouter = Router();

assignmentRouter.get('/get', gigController.getGigs);
assignmentRouter.use('/', requireAuth);
assignmentRouter.get('/:id/details', gigController.getGigDetails);
assignmentRouter.get("/my/posted", gigController.getPostedGigs);
assignmentRouter.get("/my/requested", gigController.getRequestedAssignments);
assignmentRouter.post('/create',gigController.createAssignment);

export default assignmentRouter;