import { prisma } from '@repo/prisma/db';
import { ApiError } from '@utils/ApiError.js';
import type { CreateApplicationInput } from '@repo/zod-validation/types';

export const applicationRepository = {
  createApplication: async ({
    gigId,
    userId,
    negotiatedPrice,
  }: CreateApplicationInput) => {
    const gig = await prisma.assignment.findUnique({
      where: { id: gigId },
      select: {
        id: true,
        title: true,
        postedBy: true,
      },
    });

    if (!gig) {
      throw new ApiError(404, 'Gig not found');
    }

    if (gig.postedBy === userId) {
      throw new ApiError(400, 'You cannot apply to your own gig');
    }

    const applicant = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        name: true,
      },
    });

    if (!applicant) {
      throw new ApiError(404, 'Applicant not found');
    }

    const application = await prisma.application.create({
      data: {
        gigId,
        applicantId: userId,
        negotiatedPrice,
      },
    });

    return {
      ...application,
      gigTitle: gig.title,
      applicantName: applicant.name ?? 'A student',
      postedByUserId: gig.postedBy,
    };
  },

  getGigApplicants: async (gigId: string, userId: string) => {
    const gig = await prisma.assignment.findUnique({
      where: {
        id: gigId,
      },
      select: {
        id: true,
        title: true,
        category: true,
        amount: true,
        deliveryDate: true,
        status: true,
        postedBy: true,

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
              },
            },
          },
        },
      },
    });

    if (!gig) {
      throw new ApiError(404, 'Gig not found');
    }

    if (gig.postedBy !== userId) {
      throw new ApiError(
        403,
        'You are not authorized to view these applications'
      );
    }

    return gig;
  },

  getActiveWork: async (userId: string) => {
    const now = new Date();

    const applications = await prisma.application.findMany({
      where: {
        applicantId: userId,
        status: 'ACCEPTED',

        assignment: {
          deliveryDate: {
            gte: now,
          },
          status: {
            in: ['ASSIGNED', 'SUBMITTED'],
          },
        },
      },

      orderBy: [
        {
          acceptedAt: 'desc',
        },
        {
          createdAt: 'desc',
        },
      ],

      select: {
        id: true,
        gigId: true,
        status: true,
        acceptedAt: true,
        submittedAt: true,

        assignment: {
          select: {
            id: true,
            title: true,
            category: true,
            amount: true,
            deliveryDate: true,
            deliveryAddress: true,
            status: true,

            user: {
              select: {
                id: true,
                name: true,
                image: true,
              },
            },
          },
        },
      },
    });

    return applications;
  },
};
