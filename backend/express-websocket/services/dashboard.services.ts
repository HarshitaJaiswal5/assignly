
import { dashboardRepository } from '@repositories/dashboard.repository.js';
import {
  DashboardStats,
  InProgressWork,
  Overview,
  WeeklyStats,
} from '@shared-types/dashboard.js';

const DAY_MS = 24 * 60 * 60 * 1000;

const calcTimeElapsed = (
  acceptedAt: Date,
  deliveryDate: Date,
  now: Date
): number => {
  const totalTime = deliveryDate.getTime() - acceptedAt.getTime();

  if (totalTime <= 0) return 100;

  const elapsedTime = now.getTime() - acceptedAt.getTime();
  const percentage = (elapsedTime / totalTime) * 100;

  return Math.round(Math.min(100, Math.max(0, percentage)));
};

const calcDaysElapsed = (acceptedAt: Date, now: Date): number =>
  Math.max(
    0,
    Math.floor((now.getTime() - acceptedAt.getTime()) / DAY_MS)
  );

const calcDaysLeft = (deliveryDate: Date, now: Date): number =>
  Math.max(
    0,
    Math.ceil((deliveryDate.getTime() - now.getTime()) / DAY_MS)
  );

export const dashboardServices = {
  // ---------- Dashboard stats ----------

  getStats: async (userId: string): Promise<DashboardStats> => {
    const [applications, postedGigs, activeWork, completed] =
      await Promise.all([
        dashboardRepository.countApplicationsByApplicant(userId),
        dashboardRepository.countPostedAssignments(userId),
        dashboardRepository.countActiveWork(userId),
        dashboardRepository.countCompletedWork(userId),
      ]);

    return {
      applications,
      postedGigs,
      activeWork,
      completed,
    };
  },

  // ---------- In-progress work ----------

  getInProgress: async (
    userId: string,
    limit?: number
  ): Promise<InProgressWork[]> => {
    const now = new Date();

    const work = await dashboardRepository.getActiveWork(userId, limit);

    return work.map(({ id, acceptedAt, assignment }) => {
      const effectiveAcceptedAt = acceptedAt ?? now;

      return {
        applicationId: id,
        gigId: assignment.id,
        title: assignment.title,
        category: assignment.category,
        status: assignment.status,

        timeElapsed: calcTimeElapsed(
          effectiveAcceptedAt,
          assignment.deliveryDate,
          now
        ),

        daysElapsed: calcDaysElapsed(effectiveAcceptedAt, now),

        daysLeft: calcDaysLeft(assignment.deliveryDate, now),

        deliveryDate: assignment.deliveryDate,
        acceptedAt: effectiveAcceptedAt,
      };
    });
  },

  // ---------- Weekly stats ----------

  getWeeklyStats: async (userId: string): Promise<WeeklyStats> => {
    const now = new Date();

    // Monday 00:00:00
    const startOfWeek = new Date(now);
    startOfWeek.setHours(0, 0, 0, 0);

    const day = startOfWeek.getDay();

    startOfWeek.setDate(
      startOfWeek.getDate() - (day === 0 ? 6 : day - 1)
    );

    // Next Monday 00:00:00 (exclusive)
    const endOfWeek = new Date(startOfWeek);
    endOfWeek.setDate(endOfWeek.getDate() + 7);

    const [
      upcomingSubmissions,
      assignmentsTargeted,
      earnings,
      completedWork,
    ] = await Promise.all([
      dashboardRepository.countUpcomingSubmissions(
        userId,
        startOfWeek,
        endOfWeek
      ),

      dashboardRepository.countAssignmentsTargeted(
        userId,
        startOfWeek,
        endOfWeek
      ),

      dashboardRepository.getWeeklyEarnings(
        userId,
        startOfWeek,
        endOfWeek
      ),

      dashboardRepository.countCompletedWeekWork(
        userId,
        startOfWeek,
        endOfWeek
      ),
    ]);

    return {
      upcomingSubmissions,
      assignmentsTargeted,
      earnings,
      completedWork,
    };
  },

  // ---------- Combined dashboard overview ----------

  getOverview: async (userId: string): Promise<Overview> => {
    const [stats, inProgress, weekly] = await Promise.all([
      dashboardServices.getStats(userId),
      dashboardServices.getInProgress(userId, 3),
      dashboardServices.getWeeklyStats(userId),
    ]);

    return {
      stats,
      inProgress,
      weekly,
    };
  },
};
