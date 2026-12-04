export enum GigCategory {
  DSA,
  WEB_DEV,
  JAVA,
  PYTHON,
  DATABASE,
  DESIGN,
  WRITING,
  OTHERS,
}

export interface DashboardStats {
  applications: number;
  postedGigs: number;
  activeWork: number;
  completed: number;
}

export interface InProgressWork {
  applicationId: string;
  gigId: string;
  title: string;
  category: string;
  status: string;
  timeElapsed: number;
  daysElapsed: number;
  daysLeft: number;
  deliveryDate: Date;
  acceptedAt: Date;
}

export interface WeeklyStats {
  upcomingSubmissions: number;
  assignmentsTargeted: number;
  earnings: number;
  completedWork: number;
}

export interface Overview {
  stats: DashboardStats,
  inProgress: InProgressWork[],
  weekly: WeeklyStats
}