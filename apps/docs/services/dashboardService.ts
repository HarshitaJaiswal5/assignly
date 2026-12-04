import type { Dashboard } from '@/types/dashboard.types';
import { dashboardApiService } from '@/app/api/dashboard/dashboard.api';

export class DashboardService {
  public async getOverview(): Promise<Dashboard.Overview> {
    return dashboardApiService.getOverview();
  }
}

export const dashboardService = new DashboardService();