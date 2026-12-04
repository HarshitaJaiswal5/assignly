import { applicationApiService } from '@/app/api/application/application.api';
import type { Application } from '@/types/application.types';
import type { GigApplicantsResponse } from '@/types/applicants.types';

export class ApplicationService {
  public async apply(
    data: Application.ApplyAssignmentRequest
  ): Promise<Application.ApplyResponse> {
    return applicationApiService.apply(data);
  }

  public async getGigApplicants(gigId: string): Promise<GigApplicantsResponse> {
    return applicationApiService.getGigApplicants(gigId);
  }

  public async getActiveWork(): Promise<Application.ActiveWorkItem[]> {
    return applicationApiService.getActiveWork();
  }
}

export const applicationService = new ApplicationService();
