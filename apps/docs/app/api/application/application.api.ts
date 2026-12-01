import { apiClient } from '@/lib/api/ApiClient';
import type { Application } from '@/types/application.types';
import type { GigApplicantsResponse } from '@/types/applicants.types';

export class ApplicationApiService {
  public async apply(
    data: Application.ApplyAssignmentRequest
  ): Promise<Application.ApplyResponse> {
    return apiClient.post<Application.ApplyResponse>(
      `/application/${data.gigId}/apply`,
      {
        negotiatedPrice: data.negotiatedPrice,
      }
    );
  }

  public async getGigApplicants(gigId: string): Promise<GigApplicantsResponse> {
    return apiClient.get<GigApplicantsResponse>(
      `/application/assignment/${gigId}/applications`
    );
  }

  public async getActiveWork(): Promise<Application.ActiveWorkItem[]> {
    return apiClient.get<Application.ActiveWorkItem[]>('/application/active-work');
  }
}

export const applicationApiService = new ApplicationApiService();
