export type ProfileKeyword = {
  label: string;
  tone: 'orange' | 'amber' | 'green' | 'purple' | 'blue' | 'pink';
};

export interface UpdateProfileInput {
  stream: string | null;
  campus: string | null;
  languages: string[];
  keywords: ProfileKeyword[];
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