export type PostedStatus = 'OPEN' | 'ASSIGNED' | 'SUBMITTED';

export type PostedFilter = 'ALL' | PostedStatus;

export interface ApplicantPreview {
  id: string;
  name: string;
}

export interface PostedGig {
  id: string;
  title: string;
  category: string | null;
  status: PostedStatus;
  reward: number;
  deliveryDate: string;
  applicants: number;
  applicantPreview: ApplicantPreview[];
  progress?: number;
  paid?: boolean;
}

export interface PostedGigsStats {
  posted: number;
  open: number;
  assigned: number;
  submitted: number;
  applicants: number;
}

export interface PostedGigsData {
  stats: PostedGigsStats;
  gigs: PostedGig[];
}

export interface PostedGigsResponse {
  success: boolean;
  message: string;
  data: PostedGigsData;
}
