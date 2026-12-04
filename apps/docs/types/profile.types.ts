export type KeywordTone =
  | 'orange'
  | 'amber'
  | 'green'
  | 'purple'
  | 'blue'
  | 'pink';

export interface ProfileKeyword {
  label: string;
  tone: KeywordTone;
}

export interface ProfileResponse {
  id: string;
  userId: string;

  user: {
    id: string;
    name: string | null;
    image: string | null;
  };

  year: number;
  stream: string | null;
  campus: string | null;
  languages: string[];
  keywords: ProfileKeyword[];
  skills: string[];

  gigsCompleted: number;
  onTimePercent: number;
  averageRating: number;
  ratedByCount: number;
  earnedTotal: number;
}

export interface UpdateProfileRequest {
  stream: string | null;
  campus: string | null;
  languages: string[];
  keywords: ProfileKeyword[];
}

export interface ProfileApiResponse {
  success: boolean;
  message: string;
  data: ProfileResponse;
}

export interface ProfileStats {
  completedGigs: number;
  rating: number;
  completionRate: number;
  assignmentsPosted: number;
}

export interface Profile {
  initials: string;
  name: string;
  verified: boolean;

  email: string;
  phone: string;
  location: string;

  college: string;
  program: string;
  year: string;
  skills: string[];

  stats: ProfileStats;
}