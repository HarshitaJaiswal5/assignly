export interface ApplicantActionInput {
  gigId: string;
  applicationId: string;
  userId: string;
}

export interface GetGigApplicantsInput {
  gigId: string;
  userId: string;
}

export type ApplicationStatus = 'PENDING' | 'ACCEPTED' | 'REJECTED';

export type AssignmentStatus =
  | 'OPEN'
  | 'ASSIGNED'
  | 'SUBMITTED'
  | 'CANCELLED';

export interface CreateApplicationInput {
  gigId: string;
  userId: string;
}

export interface ApplicantActionInput {
  gigId: string;
  applicationId: string;
  userId: string;
}

export interface GetGigApplicantsInput {
  gigId: string;
  userId: string;
}

export interface GigApplicant {
  applicationId: string;
  applicantId: string;
  name: string;
  avatar: string;
  branch: string | null;
  year: string;
  tags: string[];
  note: string | null;
  gigsDone: number;
  status: ApplicationStatus;
  appliedAt: string;
  acceptedAt: string | null;
  submittedAt: string | null;
}

export interface GigApplicantDetails {
  id: string;
  title: string;
  category: string;
  amount: number;
  deliveryDate: string;
  status: AssignmentStatus;
}

export interface GigApplicantStats {
  totalApplicants: number;
  pending: number;
  accepted: number;
  rejected: number;
}

export interface GigApplicants {
  gig: GigApplicantDetails;
  stats: GigApplicantStats;
  applicants: GigApplicant[];
}

export interface CreateApplicationResponse {
  id: string;
  gigId: string;
  applicantId: string;
  status: ApplicationStatus;
  createdAt: Date;
}

export interface ApplicantActionResponse {
  id: string;
  gigId: string;
  applicantId: string;
  status: ApplicationStatus;
  acceptedAt: Date | null;
  submittedAt: Date | null;
  updatedAt: Date;
}
