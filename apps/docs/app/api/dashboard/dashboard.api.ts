import { apiClient } from '@/lib/api/ApiClient';
import type { Dashboard } from '@/types/dashboard.types';

export class DashboardApiService {
  public async getOverview(): Promise<Dashboard.Overview> {
    const response = await apiClient.get<Dashboard.OverviewResponse>(
      '/dashboard'
    );
    return response.data;
  }
}

export const dashboardApiService = new DashboardApiService();