import { prisma, Prisma } from '@repo/prisma/db';
import type { ApplicantActionInput, GetGigApplicantsInput,  } from '@shared-types/application.action.js';

export const applicationActionRepository = {
  getGigWithApplicants: async ({
    gigId,
    userId,
  }: GetGigApplicantsInput) => {
    return prisma.assignment.findFirst({
      where: {
        id: gigId,
        postedBy: userId,
      },
      select: {
        id: true,
        title: true,
        category: true,
        amount: true,
        deliveryDate: true,
        status: true,

        application: {
          orderBy: {
            createdAt: 'desc',
          },
          select: {
            id: true,
            applicantId: true,
            status: true,
            createdAt: true,
            acceptedAt: true,
            submittedAt: true,

            user: {
              select: {
                id: true,
                name: true,
                image: true,
                profile: {
                  select: {
                    year: true,
                    stream: true,
                    skills: true,
                    gigsCompleted: true,
                    keywords: true,
                  },
                },
              },
            },
          },
        },
      },
    });
  },

  acceptApplicant: async ({
    gigId,
    applicationId,
    userId,
  }: ApplicantActionInput) => {
    return prisma.$transaction(
      async (tx) => {
        const gig = await tx.assignment.findFirst({
          where: {
            id: gigId,
            postedBy: userId,
            status: 'OPEN',
          },
          select: { id: true },
        });

        if (!gig) return null;

        const application = await tx.application.findFirst({
          where: {
            id: applicationId,
            gigId,
            status: 'PENDING',
          },
          select: { id: true },
        });

        if (!application) return null;

        // Reject all other pending applicants.
        await tx.application.updateMany({
          where: {
            gigId,
            status: 'PENDING',
            id: { not: applicationId },
          },
          data: {
            status: 'REJECTED',
          },
        });

        const accepted = await tx.application.updateMany({
          where: {
            id: applicationId,
            gigId,
            status: 'PENDING',
          },
          data: {
            status: 'ACCEPTED',
            acceptedAt: new Date(),
          },
        });

        if (accepted.count !== 1) {
          throw new Error('Applicant could not be accepted');
        }

        const updatedGig = await tx.assignment.updateMany({
          where: {
            id: gigId,
            postedBy: userId,
            status: 'OPEN',
          },
          data: {
            status: 'ASSIGNED',
          },
        });

        if (updatedGig.count !== 1) {
          throw new Error('Gig could not be assigned');
        }

        return tx.application.findUnique({
          where: { id: applicationId },
          select: {
            id: true,
            gigId: true,
            applicantId: true,
            status: true,
            acceptedAt: true,
            submittedAt: true,
            updatedAt: true,
          },
        });
      },
      {
        isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
      }
    );
  },

  rejectApplicant: async ({
    gigId,
    applicationId,
    userId,
  }: ApplicantActionInput) => {
    return prisma.$transaction(async (tx) => {
      const gig = await tx.assignment.findFirst({
        where: {
          id: gigId,
          postedBy: userId,
          status: 'OPEN',
        },
        select: { id: true },
      });

      if (!gig) return null;

      const result = await tx.application.updateMany({
        where: {
          id: applicationId,
          gigId,
          status: 'PENDING',
        },
        data: {
          status: 'REJECTED',
        },
      });

      if (result.count !== 1) return null;

      return tx.application.findUnique({
        where: { id: applicationId },
        select: {
          id: true,
          gigId: true,
          applicantId: true,
          status: true,
          acceptedAt: true,
          submittedAt: true,
          updatedAt: true,
        },
      });
    });
  },

  restoreApplicant: async ({
    gigId,
    applicationId,
    userId,
  }: ApplicantActionInput) => {
    return prisma.$transaction(async (tx) => {
      const gig = await tx.assignment.findFirst({
        where: {
          id: gigId,
          postedBy: userId,
          status: 'OPEN',
        },
        select: { id: true },
      });

      if (!gig) return null;

      const acceptedApplication = await tx.application.findFirst({
        where: {
          gigId,
          status: 'ACCEPTED',
        },
        select: { id: true },
      });

      if (acceptedApplication) return null;

      const result = await tx.application.updateMany({
        where: {
          id: applicationId,
          gigId,
          status: 'REJECTED',
        },
        data: {
          status: 'PENDING',
        },
      });

      if (result.count !== 1) return null;

      return tx.application.findUnique({
        where: { id: applicationId },
        select: {
          id: true,
          gigId: true,
          applicantId: true,
          status: true,
          acceptedAt: true,
          submittedAt: true,
          updatedAt: true,
        },
      });
    });
  },
};
