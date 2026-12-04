export enum GigCategory {
  DSA = 'DSA',
  WEB_DEV = 'WEB_DEV',
  CODING = 'CODING',
  DATABASE = 'DATABASE',
  DESIGN = 'DESIGN',
  WRITING = 'WRITING',
  OTHERS = 'OTHERS',
}

export namespace Dashboard {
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
    category: GigCategory;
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
    stats: DashboardStats;
    inProgress: InProgressWork[];
    weekly: WeeklyStats;
  }

  export interface OverviewResponse {
    data: Overview;
    message: string;
    success: boolean;
  }
}
