import type {
  ApplicationStatus,
  AssignmentStatus,
  skills,
} from '@repo/prisma/index';

export interface GigApplicationReceivedPayload {
  gigId: string;
  applicationId: string;
  applicantId: string;
  applicantName: string;
  postedByUserId: string;
  negotiatedPrice: number;
}

export interface GigApplicationRejectedPayload {
  gigId: string;
  applicationId: string;
  applicantId: string;
  postedByUserId: string;
  gigTitle: string;
  reason?: string;
}


export interface GigApplicant {
  applicationId: string;
  applicantId: string;
  name: string;
  avatar: string;
  status: ApplicationStatus;
  appliedAt: Date;
  acceptedAt: Date | null;
  submittedAt: Date | null;
}

export interface GigApplicantDetails {
  id: string;
  title: string;
  category: skills;
  amount: number;
  deliveryDate: Date;
  status: AssignmentStatus;
}

export interface GigApplicantStats {
  totalApplicants: number;
  pending: number;
  accepted: number;
  rejected: number;
}

export interface GigApplicantsResponse {
  gig: GigApplicantDetails;
  stats: GigApplicantStats;
  applicants: GigApplicant[];
}

export interface GigApplicantsResponse {
  gig: GigApplicantDetails;
  stats: GigApplicantStats;
  applicants: GigApplicant[];
}

export type ActiveWorkStage =
  | 'ACCEPTED'
  | 'SUBMISSION';

export interface ActiveWorkItem {
  id: string;
  applicationId: string;
  title: string;
  category: string;
  amount: number;
  deliveryDate: Date;
  deliveryAddress: string;
  stage: ActiveWorkStage;

  poster: {
    id: string;
    name: string;
    image: string | null;
  };

  acceptedAt: Date | null;
  submittedAt: Date | null;
}

export interface ActiveWorkResponse {
  summary: {
    activeGigs: number;
    awaitingReview: number;
    totalRewards: number;
  };

  assignments: ActiveWorkItem[];
}


