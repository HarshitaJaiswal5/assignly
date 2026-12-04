import {  } from '@services/assignment.services.js';
import type {
  PostedFilter,
  PostedGig,
  PostedGigsResponse,
} from '../shared-types/assignment.js';
import { assignmentRepository } from '@repositories/assignment.repository.js';


const calcProgress = (start: Date, end: Date, now: Date) => {
  const total = end.getTime() - start.getTime();
  if (total <= 0) return 100;
  const pct = ((now.getTime() - start.getTime()) / total) * 100;
  return Math.min(100, Math.max(0, Math.round(pct)));
};

export const postedGigsServices = {
  getPostedGigs: async (
    userId: string,
    filter: PostedFilter = 'ALL',
  ): Promise<PostedGigsResponse> => {
    const [assignments, acceptedTimes] = await Promise.all([
      assignmentRepository.getAssignmentsByUserId(userId),
      assignmentRepository.getAcceptedTimes(userId),
    ]);

    const acceptedAtByGig = new Map(
      acceptedTimes.map((a) => [a.gigId, a.updatedAt]),
    );

    const now = new Date();

    const allGigs = assignments.flatMap((assignment): PostedGig[] => {
      const status = assignment.status;

      // Already excluded in the query; this also narrows the type
      if (status === 'CANCELLED') return [];

      const gig: PostedGig = {
        id: assignment.id,
        title: assignment.title,
        category: assignment.category ?? null,
        status,
        reward: assignment.amount,
        deliveryDate: assignment.deliveryDate,
        applicants: assignment._count.application,
        applicantPreview: assignment.application.map((a) => ({
          id: a.user.id,
          name: a.user.name,
        })),
      };

      if (status === 'ASSIGNED') {
        gig.progress = calcProgress(
          acceptedAtByGig.get(assignment.id) ?? assignment.createdAt,
          assignment.deliveryDate,
          now,
        );
      }

      if (status === 'SUBMITTED') {
        // No payment field yet: treat submitted as paid.
        // Replace with a real flag once payments are tracked.
        gig.paid = true;
      }

      return [gig];
    });

    // Stats always describe everything, so the tab counts don't change when filtering
    const stats = {
      posted: allGigs.length,
      open: allGigs.filter((g) => g.status === 'OPEN').length,
      assigned: allGigs.filter((g) => g.status === 'ASSIGNED').length,
      submitted: allGigs.filter((g) => g.status === 'SUBMITTED').length,
      applicants: allGigs.reduce((sum, g) => sum + g.applicants, 0),
    };

    const gigs =
      filter === 'ALL' ? allGigs : allGigs.filter((g) => g.status === filter);

    return { stats, gigs };
  },
};