export type ApplicationStatus =
  | 'PENDING'
  | 'ACCEPTED'
  | 'REJECTED';

export type AssignmentStatus =
  | 'OPEN'
  | 'ASSIGNED'
  | 'SUBMITTED'
  | 'CANCELLED';

export interface GigApplicant {
  applicationId: string;
  applicantId: string;
  name: string;
  avatar: string;
  branch: string | null;
  year: number | null;
  skills: string[];
  gigsCompleted: number;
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

export interface GigApplicantsData {
  gig: GigApplicantDetails;
  stats: GigApplicantStats;
  applicants: GigApplicant[];
}

export interface GigApplicantsResponse {
  success: boolean;
  message: string;
  data: GigApplicantsData;
}

export interface ApplicationActionPayload {
  gigId: string;
  applicationId: string;
}

export interface ApplicationActionResponse {
  success: boolean;
  message: string;
  data: {
    application: {
      id: string;
      gigId: string;
      applicantId: string;
      status: ApplicationStatus;
      createdAt: string;
      updatedAt: string;
      acceptedAt: string | null;
      submittedAt: string | null;
    };
    gig: {
      id: string;
      status: AssignmentStatus;
    };
  };
}