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