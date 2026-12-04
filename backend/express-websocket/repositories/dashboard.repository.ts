import { Prisma, prisma } from '@repo/prisma/db';
import { AssignmentStatus } from '@repo/prisma/index';

const acceptedWorkWhere = (
  userId: string,
  statuses: AssignmentStatus[]
): Prisma.ApplicationWhereInput => ({
  applicantId: userId,
  status: 'ACCEPTED',
  assignment: {
    is: {
      status: {
        in: statuses,
      },
    },
  },
});

export const dashboardRepository = {
  // ---------- Lifetime counts ----------

  countApplicationsByApplicant: (userId: string) =>
    prisma.application.count({
      where: { applicantId: userId },
    }),

  countPostedAssignments: (userId: string) =>
    prisma.assignment.count({
      where: { postedBy: userId },
    }),

  countActiveWork: (userId: string) =>
    prisma.application.count({
      where: acceptedWorkWhere(userId, ['ASSIGNED']),
    }),

  countCompletedWork: (userId: string) =>
    prisma.application.count({
      where: acceptedWorkWhere(userId, ['SUBMITTED']),
    }),

  // ---------- In progress ----------

  getActiveWork: (userId: string, limit?: number) =>
    prisma.application.findMany({
      where: acceptedWorkWhere(userId, ['ASSIGNED']),
      orderBy: {
        assignment: {
          deliveryDate: 'asc',
        },
      },
      take: limit,
      select: {
        id: true,
        acceptedAt: true,
        assignment: {
          select: {
            id: true,
            title: true,
            category: true,
            status: true,
            deliveryDate: true,
          },
        },
      },
    }),

  // ---------- Weekly activity ----------
  countUpcomingSubmissions: (
    userId: string,
    startOfWeek: Date,
    endOfWeek: Date
  ) =>
    prisma.application.count({
      where: {
        applicantId: userId,
        status: 'ACCEPTED',
        assignment: {
          is: {
            status: 'ASSIGNED',
            deliveryDate: {
              gte: startOfWeek,
              lt: endOfWeek,
            },
          },
        },
      },
    }),

  countAssignmentsTargeted: (
    userId: string,
    startOfWeek: Date,
    endOfWeek: Date
  ) =>
    prisma.application.count({
      where: {
        applicantId: userId,
        createdAt: {
          gte: startOfWeek,
          lt: endOfWeek,
        },
      },
    }),

  getWeeklyEarnings: async (
    userId: string,
    startOfWeek: Date,
    endOfWeek: Date
  ) => {
    const result = await prisma.assignment.aggregate({
      where: {
        status: 'SUBMITTED',
        updatedAt: {
          gte: startOfWeek,
          lt: endOfWeek,
        },
        application: {
          some: {
            applicantId: userId,
            status: 'ACCEPTED',
          },
        },
      },
      _sum: {
        amount: true,
      },
    });

    return result._sum.amount ?? 0;
  },

  countCompletedWeekWork: (
    userId: string,
    startOfWeek: Date,
    endOfWeek: Date
  ) =>
    prisma.application.count({
      where: {
        applicantId: userId,
        status: 'ACCEPTED',
        assignment: {
          is: {
            status: 'SUBMITTED',
            updatedAt: {
              gte: startOfWeek,
              lt: endOfWeek,
            },
          },
        },
      },
    }),
};
