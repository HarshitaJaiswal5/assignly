import { apiClient } from '@/lib/api/ApiClient';
import type {
  ApplicationActionResponse,
  GigApplicantsResponse,
} from '@/types/applicants.types';
import type { ApplicationActionPayload } from '@/types/applicants.types';

export class ApplicationActionApiService {
  public async getGigApplicants(
    gigId: string
  ): Promise<GigApplicantsResponse> {
    return apiClient.get<GigApplicantsResponse>(
      `/application/${gigId}/applicants`
    );
  }

  public async acceptApplicant(
    data: ApplicationActionPayload
  ): Promise<ApplicationActionResponse> {
    return apiClient.patch<ApplicationActionResponse>(
      `/application/${data.gigId}/accept`,
      data
    );
  }

  public async rejectApplicant(
    data: ApplicationActionPayload
  ): Promise<ApplicationActionResponse> {
    return apiClient.patch<ApplicationActionResponse>(
      `/application/${data.gigId}/reject`,
      data
    );
  }

  public async restoreApplicant(
    data: ApplicationActionPayload
  ): Promise<ApplicationActionResponse> {
    return apiClient.patch<ApplicationActionResponse>(
      `/application/${data.gigId}/restore`,
      data
    );
  }
}

export const applicationActionApiService = new ApplicationActionApiService();