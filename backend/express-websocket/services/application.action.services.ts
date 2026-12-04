import { ApiError } from '@utils/ApiError.js';
import type {
  ApplicantActionSchemaWithUserType,
} from '@repo/zod-validation/types';
import { applicationActionRepository } from '@repositories/application.action.repository.js';
import { GigApplicant, GigApplicants } from '@shared-types/application.action.js';

export const applicationActionService = {
  getGigApplicants: async (
    gigId: string,
    userId: string
  ): Promise<GigApplicants> => {
    const result = await applicationActionRepository.getGigWithApplicants({
      gigId,
      userId,
    });

    if (!result) {
      throw new ApiError(
        404,
        'Gig not found or you are not authorized to view its applicants'
      );
    }

    const applicants: GigApplicant[] = result.application.map((application) => {
      const profile = application.user.profile;

      return {
        applicationId: application.id,
        applicantId: application.applicantId,
        name: application.user.name,
        avatar: application.user.image,
        branch: profile?.stream ?? null,
        year: profile ? `Year ${profile.year}` : 'Year not specified',
        tags: profile?.skills ?? [],
        note: null,
        gigsDone: profile?.gigsCompleted ?? 0,
        keywords: profile?.keywords ?? [],
        status: application.status,
        appliedAt: application.createdAt.toISOString(),
        acceptedAt: application.acceptedAt?.toISOString() ?? null,
        submittedAt: application.submittedAt?.toISOString() ?? null,
      };
    });

    const stats = {
      totalApplicants: applicants.length,
      pending: applicants.filter((a) => a.status === 'PENDING').length,
      accepted: applicants.filter((a) => a.status === 'ACCEPTED').length,
      rejected: applicants.filter((a) => a.status === 'REJECTED').length,
    };

    return {
      gig: {
        id: result.id,
        title: result.title,
        category: result.category,
        amount: result.amount,
        deliveryDate: result.deliveryDate.toISOString(),
        status: result.status,
      },
      stats,
      applicants,
    };
  },

  acceptApplicant: async (input: ApplicantActionSchemaWithUserType) => {
    const result = await applicationActionRepository.acceptApplicant(input);

    if (!result) {
      throw new ApiError(
        409,
        'Gig is unavailable or this application is no longer pending'
      );
    }

    return result;
  },

  rejectApplicant: async (input: ApplicantActionSchemaWithUserType) => {
    const result = await applicationActionRepository.rejectApplicant(input);

    if (!result) {
      throw new ApiError(
        409,
        'Gig is unavailable or this application is no longer pending'
      );
    }

    return result;
  },

  restoreApplicant: async (input: ApplicantActionSchemaWithUserType) => {
    const result = await applicationActionRepository.restoreApplicant(input);

    if (!result) {
      throw new ApiError(
        409,
        'Applicant cannot be restored. The gig may already be assigned, or the application is not rejected.'
      );
    }

    return result;
  },
};
