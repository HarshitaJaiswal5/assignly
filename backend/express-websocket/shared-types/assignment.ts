import { Prisma } from '@repo/prisma/db';

export type AssignmentRecordWithApplicantCount = Prisma.AssignmentGetPayload<{
  include: {
    _count: {
      select: {
        application: true;
      };
    };
  };
}>;

export type AssignmentRecord = Prisma.AssignmentGetPayload<{}>;

export type ApplicationRecord = Prisma.ApplicationGetPayload<{}>;

export type PostedAssignment = AssignmentRecordWithApplicantCount & {
  applicantCount: number;
};

export type RequestedAssignment = AssignmentRecord & {
  id: string;
  applicationId: ApplicationRecord['id'];
  applicationStatus: ApplicationRecord['status'];
  appliedAt: ApplicationRecord['createdAt'];
};

// shared-types/posted-gigs.ts

/**
 * Same values as the DB enum (CANCELLED is never returned).
 * UI labels: OPEN = "Open", ASSIGNED = "In progress", SUBMITTED = "Completed".
 */
export type PostedStatus = 'OPEN' | 'ASSIGNED' | 'SUBMITTED';

export type PostedFilter = 'ALL' | PostedStatus;

export interface ApplicantPreview {
  id: string;
  name: string;
  // add `image` here once your User model exposes a photo URL
}

export interface PostedGig {
  id: string;
  title: string;
  category: string | null;
  status: PostedStatus;
  reward: number;
  deliveryDate: Date;
  applicants: number; // total applications received
  applicantPreview: ApplicantPreview[]; // newest 3, for the avatar stack
  progress?: number; // 0-100, only for ASSIGNED
  paid?: boolean; // only for SUBMITTED
}

export interface PostedGigsStats {
  posted: number;
  open: number;
  assigned: number;
  submitted: number;
  applicants: number;
}

export interface PostedGigsResponse {
  stats: PostedGigsStats; // always counts ALL gigs, even when a filter is applied
  gigs: PostedGig[];
}