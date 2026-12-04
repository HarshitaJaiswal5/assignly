import { applicationRepository } from '@repositories/application.repository.js';
import type { CreateApplicationInput } from '@repo/zod-validation/types';
import type { ApplicationNotificationService } from '@wss/services/notification.services.js';
import {
  ActiveWorkItem,
  ActiveWorkStage,
  GigApplicantsResponse,
} from '@shared-types/application.js';

let notificationService: ApplicationNotificationService | undefined;

export const applicationService = {
  setNotificationService(service: ApplicationNotificationService): void {
    notificationService = service;
  },

  createApplication: async ({
    gigId,
    userId,
    negotiatedPrice,
  }: CreateApplicationInput) => {
    const application = await applicationRepository.createApplication({
      gigId,
      userId,
      negotiatedPrice,
    });

    console.log('Notification service exists:', Boolean(notificationService));

    try {
      notificationService?.notifyGigOwner({
        gigId: application.gigId,
        applicationId: application.id,
        applicantId: application.applicantId,
        applicantName: application.applicantName,
        postedByUserId: application.postedByUserId,
        negotiatedPrice: application.negotiatedPrice,
      });
      console.log('Notification emit attempted');
    } catch (error) {
      console.error('Failed to send application notification:', error);
    }

    return application;
  },

  getGigApplicants: async (
    gigId: string,
    userId: string
  ): Promise<GigApplicantsResponse> => {
    const gig = await applicationRepository.getGigApplicants(gigId, userId);

    const applicants = gig.application.map((application) => ({
      applicationId: application.id,
      applicantId: application.user.id,
      name: application.user.name,
      avatar: application.user.image,
      status: application.status,
      appliedAt: application.createdAt,
      acceptedAt: application.acceptedAt,
      submittedAt: application.submittedAt,
    }));

    return {
      gig: {
        id: gig.id,
        title: gig.title,
        category: gig.category,
        amount: gig.amount,
        deliveryDate: gig.deliveryDate,
        status: gig.status,
      },

      stats: {
        totalApplicants: applicants.length,
        pending: applicants.filter((app) => app.status === 'PENDING').length,
        accepted: applicants.filter((app) => app.status === 'ACCEPTED').length,
        rejected: applicants.filter((app) => app.status === 'REJECTED').length,
      },

      applicants,
    };
  },

  getActiveWork: async (userId: string): Promise<ActiveWorkItem[]> => {
    const applications = await applicationRepository.getActiveWork(userId);

    return applications.map((application): ActiveWorkItem => {
      const gig = application.assignment;

      const stage: ActiveWorkStage =
        application.submittedAt || gig.status === 'SUBMITTED'
          ? 'SUBMISSION'
          : 'ACCEPTED';

      return {
        id: gig.id,
        applicationId: application.id,
        title: gig.title,
        category: gig.category,
        amount: gig.amount,
        deliveryDate: gig.deliveryDate,
        deliveryAddress: gig.deliveryAddress,
        stage,

        poster: {
          id: gig.user.id,
          name: gig.user.name ?? 'Anonymous',
          image: gig.user.image,
        },

        acceptedAt: application.acceptedAt,
        submittedAt: application.submittedAt,
      };
    });
  },
};
